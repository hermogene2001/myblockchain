const express = require('express');
const router = express.Router();
const blockchainService = require('../services/blockchainService');

/**
 * Get all fraction token balances for an account (REAL blockchain data)
 */
router.get('/:account', async (req, res) => {
  try {
    const { account } = req.params;
    
    // Validate address
    if (!account || !/^0x[a-fA-F0-9]{40}$/.test(account)) {
      return res.status(400).json({ error: 'Invalid account address' });
    }
    
    // Get user's complete portfolio from blockchain
    const holdings = await blockchainService.getUserPortfolio(account);
    
    // Transform to expected format
    const balances = holdings.map(holding => ({
      vaultId: holding.id,
      vaultAddress: holding.vaultAddress,
      tokenAddress: holding.fractionToken,
      balance: holding.userBalance,
      totalSupply: holding.totalSupply,
      percentage: holding.percentage,
      nftContract: holding.nftContract,
      tokenId: holding.tokenId,
      isFractionalized: holding.isFractionalized
    }));
    
    res.json(balances);
  } catch (error) {
    console.error('Error fetching balances:', error);
    res.status(500).json({ 
      error: error.message,
      message: 'Failed to fetch balances from blockchain'
    });
  }
});

/**
 * Get specific fraction token balance (REAL blockchain query)
 */
router.get('/:account/:tokenAddress', async (req, res) => {
  try {
    const { account, tokenAddress } = req.params;
    
    // Validate addresses
    if (!account || !/^0x[a-fA-F0-9]{40}$/.test(account)) {
      return res.status(400).json({ error: 'Invalid account address' });
    }
    
    if (!tokenAddress || !/^0x[a-fA-F0-9]{40}$/.test(tokenAddress)) {
      return res.status(400).json({ error: 'Invalid token address' });
    }
    
    // Query actual ERC20 contract
    const balance = await blockchainService.getFractionBalance(tokenAddress, account);
    
    res.json({
      balance: balance,
      tokenAddress: tokenAddress,
      account: account
    });
  } catch (error) {
    console.error('Error fetching balance:', error);
    res.status(500).json({ 
      error: error.message,
      message: 'Failed to fetch token balance'
    });
  }
});

module.exports = router;
