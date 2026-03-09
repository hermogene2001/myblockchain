const blockchainService = require('../services/blockchainService');

/**
 * Get all vaults from blockchain (with optional user balance)
 */
exports.getVaults = async (req, res) => {
  try {
    const { account } = req.query;
    
    // Get all vaults from blockchain with real-time data
    const vaults = await blockchainService.getAllVaultsWithBalances(account || null);
    
    res.json(vaults);
  } catch (error) {
    console.error('Error getting vaults:', error);
    res.status(500).json({ 
      error: error.message,
      message: 'Failed to fetch vaults from blockchain'
    });
  }
};

/**
 * Get specific vault details from blockchain
 */
exports.getVault = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get all vaults and find the matching one
    const allVaults = await blockchainService.getAllVaultsWithBalances(null);
    const vault = allVaults.find(v => v.id === parseInt(id) || v.vaultAddress.toLowerCase() === id.toLowerCase());
    
    if (!vault) {
      return res.status(404).json({ error: 'Vault not found' });
    }
    
    res.json(vault);
  } catch (error) {
    console.error('Error getting vault:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Create vault on blockchain (calls smart contract)
 */
exports.createVault = async (req, res) => {
  try {
    const { nftContract, tokenId, totalSupply, fee } = req.body;
    
    // Validate required parameters
    if (!nftContract || !tokenId || !totalSupply) {
      return res.status(400).json({ 
        error: 'Missing required fields: nftContract, tokenId, totalSupply' 
      });
    }
    
    // Create vault on blockchain via smart contract
    const result = await blockchainService.createVault(
      nftContract, 
      tokenId.toString(), 
      totalSupply.toString(),
      fee || '0.01'
    );
    
    res.json({
      success: true,
      ...result,
      message: 'Vault created successfully on blockchain'
    });
  } catch (error) {
    console.error('Error creating vault:', error);
    res.status(500).json({ 
      error: error.message,
      message: error.reason || 'Failed to create vault on blockchain'
    });
  }
};