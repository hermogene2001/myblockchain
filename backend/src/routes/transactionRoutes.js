const express = require('express');
const router = express.Router();
const Transaction = require('../models/transactionModel');

// Get all transactions for an account
router.get('/:account', async (req, res) => {
  try {
    const { account } = req.params;
    const { type, status, limit = 50, offset = 0 } = req.query;

    // Build query
    const where = { account };
    
    if (type && type !== 'all') {
      where.type = type;
    }
    
    if (status) {
      where.status = status;
    }

    const transactions = await Transaction.findAll({
      where,
      order: [['timestamp', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json(transactions);
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get transaction by hash
router.get('/hash/:hash', async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      where: { hash: req.params.hash }
    });

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    res.json(transaction);
  } catch (error) {
    console.error('Error fetching transaction:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create new transaction (called by event listener)
router.post('/', async (req, res) => {
  try {
    const {
      hash,
      type,
      account,
      vaultId,
      amount,
      price,
      totalCost,
      from,
      to,
      timestamp,
      blockNumber,
      nftContract,
      tokenId,
      fractionToken,
      listingId,
      gasUsed,
      gasPrice
    } = req.body;

    // Check if transaction already exists
    const existing = await Transaction.findOne({ where: { hash } });
    if (existing) {
      return res.status(409).json({ error: 'Transaction already exists' });
    }

    const transaction = await Transaction.create({
      hash,
      type,
      account,
      vaultId,
      amount,
      price,
      totalCost,
      from,
      to,
      timestamp: timestamp || Date.now(),
      blockNumber,
      nftContract,
      tokenId,
      fractionToken,
      listingId,
      gasUsed,
      gasPrice,
      status: blockNumber ? 'confirmed' : 'pending'
    });

    res.status(201).json(transaction);
  } catch (error) {
    console.error('Error creating transaction:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update transaction status (e.g., pending → confirmed)
router.put('/:hash', async (req, res) => {
  try {
    const { hash } = req.params;
    const updates = req.body;

    const [updated] = await Transaction.update(updates, {
      where: { hash }
    });

    if (!updated) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    const updatedTransaction = await Transaction.findOne({ where: { hash } });
    res.json(updatedTransaction);
  } catch (error) {
    console.error('Error updating transaction:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get transaction statistics for an account
router.get('/stats/:account', async (req, res) => {
  try {
    const { account } = req.params;

    const total = await Transaction.count({ where: { account } });
    const buys = await Transaction.count({ where: { account, type: 'buy' } });
    const sells = await Transaction.count({ where: { account, type: 'sell' } });
    const redeems = await Transaction.count({ where: { account, type: 'redeem' } });
    const creates = await Transaction.count({ where: { account, type: 'create_vault' } });

    res.json({
      total,
      buys,
      sells,
      redeems,
      creates
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
