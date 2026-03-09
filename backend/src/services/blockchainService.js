const { ethers } = require('ethers');
const path = require('path');
const fs = require('fs');

// Load contract ABIs from artifacts directory
const artifactsPath = path.join(__dirname, '../../../artifacts/contracts');

function loadABI(contractName) {
  try {
    const abiPath = path.join(artifactsPath, `${contractName}.sol`, `${contractName}.json`);
    const artifact = JSON.parse(fs.readFileSync(abiPath, 'utf8'));
    return artifact.abi;
  } catch (error) {
    console.error(`Error loading ${contractName} ABI:`, error.message);
    return [];
  }
}

const VaultFactoryABI = loadABI('VaultFactory');
const FractionalVaultABI = loadABI('FractionalVault');
const FractionTokenABI = loadABI('FractionToken');
const FractionalMarketplaceABI = loadABI('FractionalMarketplace');

// Standard ERC20 ABI (just what we need)
const ERC20_ABI = [
  "function balanceOf(address account) view returns (uint256)",
  "function totalSupply() view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)"
];

class BlockchainService {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(process.env.RPC_URL || 'http://localhost:8545');
    this.wallet = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);
    
    // Contract instances
    this.vaultFactory = null;
    this.marketplace = null;
    
    if (process.env.VAULT_FACTORY_ADDRESS) {
      this.vaultFactory = new ethers.Contract(
        process.env.VAULT_FACTORY_ADDRESS,
        VaultFactoryABI,
        this.wallet
      );
    }
    
    if (process.env.MARKETPLACE_ADDRESS) {
      this.marketplace = new ethers.Contract(
        process.env.MARKETPLACE_ADDRESS,
        FractionalMarketplaceABI,
        this.wallet
      );
    }
  }

  /**
   * Get real fraction token balance for a user
   */
  async getFractionBalance(tokenAddress, account) {
    try {
      const tokenContract = new ethers.Contract(tokenAddress, ERC20_ABI, this.provider);
      const balance = await tokenContract.balanceOf(account);
      return ethers.formatEther(balance);
    } catch (error) {
      console.error(`Error getting balance for ${tokenAddress}:`, error);
      return '0';
    }
  }

  /**
   * Get all vaults with user balances
   */
  async getAllVaultsWithBalances(userAccount) {
    if (!this.vaultFactory) {
      throw new Error('VaultFactory not deployed');
    }

    try {
      // Get all vault events from blockchain
      const filter = this.vaultFactory.filters.VaultCreated();
      const events = await this.vaultFactory.queryFilter(filter);
      
      const vaults = [];
      
      for (const event of events) {
        const vaultAddress = event.args.vault;
        const nftContract = event.args.nftContract;
        const tokenId = event.args.tokenId;
        const creator = event.args.creator;
        
        // Get vault details
        const vaultContract = new ethers.Contract(vaultAddress, FractionalVaultABI, this.provider);
        
        try {
          const fractionTokenAddress = await vaultContract.fractionToken();
          const totalSupply = await vaultContract.totalSupply();
          const isFractionalized = await vaultContract.isFractionalized();
          
          // Get user's balance if account provided
          let userBalance = '0';
          let percentage = '0.00';
          
          if (userAccount && fractionTokenAddress !== ethers.ZeroAddress) {
            const tokenContract = new ethers.Contract(fractionTokenAddress, ERC20_ABI, this.provider);
            const balance = await tokenContract.balanceOf(userAccount);
            userBalance = ethers.formatEther(balance);
            
            const total = ethers.formatEther(totalSupply);
            percentage = ((parseFloat(userBalance) / parseFloat(total)) * 100).toFixed(2);
          }
          
          vaults.push({
            id: vaults.length + 1,
            vaultAddress,
            nftContract,
            tokenId: tokenId.toString(),
            fractionToken: fractionTokenAddress,
            totalSupply: ethers.formatEther(totalSupply),
            creator,
            isFractionalized,
            userBalance,
            percentage
          });
        } catch (error) {
          console.error(`Error fetching vault ${vaultAddress}:`, error);
        }
      }
      
      return vaults;
    } catch (error) {
      console.error('Error getting all vaults:', error);
      return [];
    }
  }

  /**
   * Get user's complete portfolio
   */
  async getUserPortfolio(account) {
    if (!account) return [];

    try {
      const vaults = await this.getAllVaultsWithBalances(account);
      
      // Filter to only show vaults where user has balance
      const holdings = vaults.filter(v => parseFloat(v.userBalance) > 0);
      
      return holdings;
    } catch (error) {
      console.error('Error getting user portfolio:', error);
      return [];
    }
  }

  /**
   * Create a new vault
   */
  async createVault(nftContract, tokenId, totalSupply, fee = '0.01') {
    if (!this.vaultFactory) {
      throw new Error('VaultFactory not deployed');
    }

    try {
      const tx = await this.vaultFactory.createVault(
        nftContract,
        BigInt(tokenId),
        BigInt(totalSupply),
        { value: ethers.parseEther(fee) }
      );
      
      const receipt = await tx.wait();
      
      // Find the VaultCreated event
      const event = receipt.logs.find(log => {
        try {
          const parsed = this.vaultFactory.interface.parseLog(log);
          return parsed && parsed.name === 'VaultCreated';
        } catch {
          return false;
        }
      });
      
      if (event) {
        const parsed = this.vaultFactory.interface.parseLog(event);
        return {
          success: true,
          vaultAddress: parsed.args.vault,
          txHash: receipt.hash
        };
      }
      
      return { success: true, txHash: receipt.hash };
    } catch (error) {
      console.error('Error creating vault:', error);
      throw error;
    }
  }

  /**
   * Fractionalize a vault
   */
  async fractionalize(vaultAddress) {
    try {
      const vaultContract = new ethers.Contract(vaultAddress, FractionalVaultABI, this.wallet);
      const tx = await vaultContract.fractionalize();
      const receipt = await tx.wait();
      
      return {
        success: true,
        txHash: receipt.hash
      };
    } catch (error) {
      console.error('Error fractionalizing:', error);
      throw error;
    }
  }

  /**
   * Create a listing on marketplace
   */
  async createListing(vaultAddress, fractionToken, amount, pricePerToken) {
    if (!this.marketplace) {
      throw new Error('Marketplace not deployed');
    }

    try {
      // First approve marketplace to spend tokens
      const tokenContract = new ethers.Contract(fractionToken, ERC20_ABI, this.wallet);
      const approveTx = await tokenContract.approve(
        process.env.MARKETPLACE_ADDRESS,
        ethers.parseEther(amount.toString())
      );
      await approveTx.wait();
      
      // Create listing
      const tx = await this.marketplace.createListing(
        vaultAddress,
        fractionToken,
        BigInt(amount),
        ethers.parseEther(pricePerToken.toString())
      );
      
      const receipt = await tx.wait();
      
      // Find ListingCreated event
      const event = receipt.logs.find(log => {
        try {
          const parsed = this.marketplace.interface.parseLog(log);
          return parsed && parsed.name === 'ListingCreated';
        } catch {
          return false;
        }
      });
      
      let listingId = null;
      if (event) {
        const parsed = this.marketplace.interface.parseLog(event);
        listingId = parsed.args.listingId.toString();
      }
      
      return {
        success: true,
        listingId,
        txHash: receipt.hash
      };
    } catch (error) {
      console.error('Error creating listing:', error);
      throw error;
    }
  }

  /**
   * Buy fractions from marketplace
   */
  async buyFractions(listingId, amount) {
    if (!this.marketplace) {
      throw new Error('Marketplace not deployed');
    }

    try {
      // Get listing details
      const listing = await this.marketplace.listings(listingId);
      const totalCost = BigInt(amount) * listing.pricePerToken;
      
      const tx = await this.marketplace.buyFractions(
        BigInt(listingId),
        BigInt(amount),
        { value: totalCost }
      );
      
      const receipt = await tx.wait();
      
      return {
        success: true,
        txHash: receipt.hash,
        totalCost: ethers.formatEther(totalCost)
      };
    } catch (error) {
      console.error('Error buying fractions:', error);
      throw error;
    }
  }

  /**
   * Redeem NFT from vault
   */
  async redeemNFT(vaultAddress, amount) {
    try {
      const vaultContract = new ethers.Contract(vaultAddress, FractionalVaultABI, this.wallet);
      const tx = await vaultContract.initiateRedeem(BigInt(amount));
      const receipt = await tx.wait();
      
      return {
        success: true,
        txHash: receipt.hash
      };
    } catch (error) {
      console.error('Error redeeming NFT:', error);
      throw error;
    }
  }

  /**
   * Get active listings
   */
  async getActiveListings() {
    if (!this.marketplace) return [];

    try {
      const listingIds = await this.marketplace.getActiveListings();
      const listings = [];
      
      for (const id of listingIds) {
        const listing = await this.marketplace.listings(id);
        if (listing.active) {
          listings.push({
            id: id.toString(),
            vault: listing.vault,
            fractionToken: listing.fractionToken,
            seller: listing.seller,
            amount: listing.amount.toString(),
            pricePerToken: ethers.formatEther(listing.pricePerToken),
            active: listing.active
          });
        }
      }
      
      return listings;
    } catch (error) {
      console.error('Error getting active listings:', error);
      return [];
    }
  }

  /**
   * Get transaction history for an account
   */
  async getTransactionHistory(account) {
    try {
      const transactions = [];
      
      // Get VaultFactory events
      if (this.vaultFactory) {
        // Vault creations by this user
        const vaultFilter = this.vaultFactory.filters.VaultCreated(null, null, null, account);
        const vaultEvents = await this.vaultFactory.queryFilter(vaultFilter, -1000);
        
        for (const event of vaultEvents) {
          const block = await event.getBlock();
          transactions.push({
            type: 'create_vault',
            hash: event.transactionHash,
            blockNumber: event.blockNumber,
            timestamp: block.timestamp * 1000,
            vaultId: transactions.filter(t => t.type === 'create_vault').length + 1,
            vaultAddress: event.args.vault,
            nftContract: event.args.nftContract,
            tokenId: event.args.tokenId.toString(),
            from: account,
            status: 'confirmed'
          });
        }
      }
      
      // Get Marketplace events
      if (this.marketplace) {
        // Listings created by this user
        try {
          const listingFilter = this.marketplace.filters.ListingCreated(null, null, account);
          const listingEvents = await this.marketplace.queryFilter(listingFilter, -1000);
          
          for (const event of listingEvents) {
            const block = await event.getBlock();
            transactions.push({
              type: 'create_listing',
              hash: event.transactionHash,
              blockNumber: event.blockNumber,
              timestamp: block.timestamp * 1000,
              vaultId: transactions.filter(t => t.type === 'create_listing').length + 1,
              listingId: event.args.listingId.toString(),
              amount: event.args.amount.toString(),
              pricePerToken: ethers.formatUnits(event.args.pricePerToken, 18),
              from: account,
              status: 'confirmed'
            });
          }
        } catch (error) {
          console.error('Error fetching listing events:', error.message);
        }
        
        // Fraction purchases (buyers)
        try {
          const buyFilter = this.marketplace.filters.ListingFilled(null, null);
          const buyEvents = await this.marketplace.queryFilter(buyFilter, -1000);
          
          for (const event of buyEvents) {
            const block = await event.getBlock();
            // Only show buys where this user was the buyer
            if (event.args.buyer && event.args.buyer.toLowerCase() === account.toLowerCase()) {
              transactions.push({
                type: 'buy',
                hash: event.transactionHash,
                blockNumber: event.blockNumber,
                timestamp: block.timestamp * 1000,
                vaultId: transactions.filter(t => t.type === 'buy').length + 1,
                listingId: event.args.listingId.toString(),
                amount: event.args.amount.toString(),
                totalCost: ethers.formatUnits(event.args.totalCost, 18),
                from: 'Unknown', // Seller not in event
                to: event.args.buyer,
                status: 'confirmed'
              });
            }
          }
        } catch (error) {
          console.error('Error fetching buy events:', error.message);
        }
      }
      
      // Get FractionalVault redeem events (need to query individual vaults)
      // This is more complex, so we'll query from known vaults
      const allVaults = await this.getAllVaultsWithBalances();
      for (const vault of allVaults) {
        try {
          const vaultContract = new ethers.Contract(vault.vaultAddress, FractionalVaultABI, this.provider);
          
          // Query RedeemStarted events
          const redeemFilter = vaultContract.filters.RedeemStarted(null, account);
          const redeemEvents = await vaultContract.queryFilter(redeemFilter, -1000);
          
          for (const event of redeemEvents) {
            const block = await event.getBlock();
            transactions.push({
              type: 'redeem',
              hash: event.transactionHash,
              blockNumber: event.blockNumber,
              timestamp: block.timestamp * 1000,
              vaultId: transactions.filter(t => t.type === 'redeem').length + 1,
              amount: event.args.amount.toString(),
              from: account,
              status: 'confirmed'
            });
          }
          
          // Query RedeemCompleted events
          const completeFilter = vaultContract.filters.RedeemCompleted(null, null, null);
          const completeEvents = await vaultContract.queryFilter(completeFilter, -1000);
          
          for (const event of completeEvents) {
            // Check if this redemption was initiated by our account
            const relatedRedeem = transactions.find(t => 
              t.type === 'redeem' && 
              t.hash === event.transactionHash
            );
            
            if (relatedRedeem) {
              relatedRedeem.nftReceived = true;
            }
          }
        } catch (error) {
          console.error(`Error fetching redeem events for vault ${vault.vaultAddress}:`, error);
        }
      }
      
      return transactions.sort((a, b) => b.blockNumber - a.blockNumber);
    } catch (error) {
      console.error('Error getting transaction history:', error);
      return [];
    }
  }
}

module.exports = new BlockchainService();
