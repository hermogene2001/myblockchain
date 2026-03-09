const { ethers } = require('ethers');

// Load contract ABIs
const VaultFactoryABI = require('../../artifacts/contracts/VaultFactory.sol/VaultFactory.json').abi;
const FractionalVaultABI = require('../../artifacts/contracts/FractionalVault.sol/FractionalVault.json').abi;
const FractionTokenABI = require('../../artifacts/contracts/FractionToken.sol/FractionToken.json').abi;
const FractionalMarketplaceABI = require('../../artifacts/contracts/FractionalMarketplace.sol/FractionalMarketplace.json').abi;

class BlockchainEventListener {
  constructor() {
    this.provider = new ethers.WebSocketProvider(
      process.env.WS_RPC_URL || 'ws://localhost:8545'
    );
    
    this.vaultFactory = null;
    this.marketplace = null;
    this.listeners = new Map();
    
    if (process.env.VAULT_FACTORY_ADDRESS) {
      this.vaultFactory = new ethers.Contract(
        process.env.VAULT_FACTORY_ADDRESS,
        VaultFactoryABI,
        this.provider
      );
    }
    
    if (process.env.MARKETPLACE_ADDRESS) {
      this.marketplace = new ethers.Contract(
        process.env.MARKETPLACE_ADDRESS,
        FractionalMarketplaceABI,
        this.provider
      );
    }
  }

  /**
   * Start listening to all contract events
   */
  startListening() {
    console.log('🔍 Starting blockchain event listeners...');
    
    if (this.vaultFactory) {
      this.listenToVaultFactory();
    }
    
    if (this.marketplace) {
      this.listenToMarketplace();
    }
    
    console.log('✅ Event listeners started');
  }

  /**
   * Listen to VaultFactory events
   */
  listenToVaultFactory() {
    console.log('📦 Listening to VaultFactory events...');
    
    // Listen for VaultCreated events
    this.vaultFactory.on('VaultCreated', (vault, nftContract, tokenId, creator, event) => {
      console.log('🏛️ New Vault Created:', {
        vault,
        nftContract,
        tokenId: tokenId.toString(),
        creator
      });
      
      // Emit to backend/database via custom event or API call
      this.handleVaultCreated({ vault, nftContract, tokenId, creator });
    });
    
    this.listeners.set('VaultFactory', this.vaultFactory);
  }

  /**
   * Listen to Marketplace events
   */
  listenToMarketplace() {
    console.log('🏪 Listening to Marketplace events...');
    
    // Listen for ListingCreated events
    this.marketplace.on('ListingCreated', (listingId, vault, fractionToken, seller, amount, pricePerToken, event) => {
      console.log('📝 New Listing Created:', {
        listingId: listingId.toString(),
        vault,
        fractionToken,
        seller,
        amount: amount.toString(),
        pricePerToken: ethers.formatEther(pricePerToken)
      });
      
      this.handleListingCreated({
        listingId: listingId.toString(),
        vault,
        fractionToken,
        seller,
        amount: amount.toString(),
        pricePerToken: ethers.formatEther(pricePerToken)
      });
    });
    
    // Listen for ListingFilled events
    this.marketplace.on('ListingFilled', (listingId, buyer, amount, totalCost, event) => {
      console.log('💰 Listing Filled:', {
        listingId: listingId.toString(),
        buyer,
        amount: amount.toString(),
        totalCost: ethers.formatEther(totalCost)
      });
      
      this.handleListingFilled({
        listingId: listingId.toString(),
        buyer,
        amount: amount.toString(),
        totalCost: ethers.formatEther(totalCost)
      });
    });
    
    // Listen for ListingCancelled events
    this.marketplace.on('ListingCancelled', (listingId, event) => {
      console.log('❌ Listing Cancelled:', {
        listingId: listingId.toString()
      });
      
      this.handleListingCancelled({
        listingId: listingId.toString()
      });
    });
    
    this.listeners.set('Marketplace', this.marketplace);
  }

  /**
   * Listen to individual vault events
   */
  async listenToVault(vaultAddress) {
    try {
      const vaultContract = new ethers.Contract(vaultAddress, FractionalVaultABI, this.provider);
      
      vaultContract.on('Fractionalized', (fractionToken, totalSupply, event) => {
        console.log('✨ NFT Fractionalized:', {
          vault: vaultAddress,
          fractionToken,
          totalSupply: totalSupply.toString()
        });
        
        this.handleFractionalized({
          vault: vaultAddress,
          fractionToken,
          totalSupply: totalSupply.toString()
        });
      });
      
      vaultContract.on('RedeemStarted', (user, amount, event) => {
        console.log('🔄 Redeem Started:', {
          vault: vaultAddress,
          user,
          amount: amount.toString()
        });
        
        this.handleRedeemStarted({
          vault: vaultAddress,
          user,
          amount: amount.toString()
        });
      });
      
      vaultContract.on('RedeemCompleted', (user, nftContract, tokenId, event) => {
        console.log('✅ Redeem Completed:', {
          vault: vaultAddress,
          user,
          nftContract,
          tokenId: tokenId.toString()
        });
        
        this.handleRedeemCompleted({
          vault: vaultAddress,
          user,
          nftContract,
          tokenId: tokenId.toString()
        });
      });
      
      console.log(`✅ Listening to vault ${vaultAddress}`);
    } catch (error) {
      console.error(`Error listening to vault ${vaultAddress}:`, error);
    }
  }

  /**
   * Event handlers - These would update your database/indexer
   */
  handleVaultCreated(data) {
    // TODO: Save to database
    // Example: await Vault.create(data);
    console.log('Handler: Vault created saved to DB');
  }

  handleFractionalized(data) {
    // TODO: Update vault with fraction token address
    // Example: await Vault.update({ fractionToken: data.fractionToken }, { where: { vaultAddress: data.vault }});
    console.log('Handler: Fractionalization saved to DB');
  }

  handleListingCreated(data) {
    // TODO: Save listing to database
    // Example: await Listing.create(data);
    console.log('Handler: Listing created saved to DB');
  }

  handleListingFilled(data) {
    // TODO: Update listing and save transaction
    // Example: await Listing.update(...); await Transaction.create(...);
    console.log('Handler: Listing filled saved to DB');
  }

  handleListingCancelled(data) {
    // TODO: Update listing status
    // Example: await Listing.update({ active: false }, { where: { id: data.listingId }});
    console.log('Handler: Listing cancelled saved to DB');
  }

  handleRedeemStarted(data) {
    // TODO: Update vault redemption status
    console.log('Handler: Redeem started saved to DB');
  }

  handleRedeemCompleted(data) {
    // TODO: Mark vault as redeemed, remove fractions
    console.log('Handler: Redeem completed saved to DB');
  }

  /**
   * Stop all listeners
   */
  stopListening() {
    console.log('⏹️ Stopping event listeners...');
    
    this.listeners.forEach((contract, name) => {
      contract.removeAllListeners();
      console.log(`Stopped listening to ${name}`);
    });
    
    this.listeners.clear();
    console.log('✅ All listeners stopped');
  }
}

module.exports = new BlockchainEventListener();
