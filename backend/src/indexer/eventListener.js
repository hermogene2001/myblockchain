const ethers = require('ethers');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL || 'http://localhost:8545');
const vaultFactoryAddress = process.env.VAULT_FACTORY_ADDRESS;
const marketplaceAddress = process.env.MARKETPLACE_ADDRESS;

// Load ABIs from artifacts directory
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

const vaultFactoryABI = loadABI('VaultFactory');
const marketplaceABI = loadABI('FractionalMarketplace');

if (!vaultFactoryAddress) {
  console.error('VAULT_FACTORY_ADDRESS not set in environment variables');
  // Don't exit, continue with mock mode
}

const vaultFactory = vaultFactoryAddress 
  ? new ethers.Contract(vaultFactoryAddress, vaultFactoryABI, provider)
  : null;

// Listen for VaultCreated events
if (vaultFactory) {
  vaultFactory.on('VaultCreated', async (vaultAddress, nftContract, tokenId, creator, event) => {
    try {
      console.log(`📦 VaultCreated event detected: ${vaultAddress}`);
      
      // Get vault details
      const vaultContract = new ethers.Contract(
        vaultAddress,
        require('../../../artifacts/contracts/FractionalVault.json').abi,
        provider
      );
      
      const totalSupply = await vaultContract.totalSupply();
      const fractionToken = await vaultContract.fractionToken();
      const owner = await vaultContract.owner();
      
      // Create vault record in database
      await Vault.findOrCreate({
        where: { id: parseInt(event.log.blockNumber) },
        defaults: {
          nftContract,
          tokenId: tokenId.toString(),
          fractionToken,
          totalSupply: totalSupply.toString(),
          creator,
        }
      });
      
      // Create transaction record
      await Transaction.create({
        hash: event.log.transactionHash,
        type: 'create_vault',
        account: creator,
        vaultId: parseInt(event.log.blockNumber),
        nftContract,
        tokenId: tokenId.toString(),
        totalSupply: totalSupply.toString(),
        from: creator,
        to: vaultAddress,
        timestamp: Date.now(),
        blockNumber: parseInt(event.log.blockNumber),
        status: 'confirmed'
      });
      
      console.log(`✅ Vault ${vaultAddress} saved to database`);
    } catch (error) {
      console.error('Error processing VaultCreated event:', error);
    }
  });
  
  console.log('✅ Event listener started. Listening for VaultCreated events...');
} else {
  console.log('⚠️  VAULT_FACTORY_ADDRESS not set, skipping vault listener');
}