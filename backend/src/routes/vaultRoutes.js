const express = require('express');
const router = express.Router();
const vaultController = require('../controllers/vaultController');

// Get all vaults
router.get('/', vaultController.getVaults);

// Get vault by ID
router.get('/:id', vaultController.getVault);

// Create new vault
router.post('/', vaultController.createVault);

// Update vault
router.put('/:id', async (req, res) => {
  try {
    const Vault = require('../models/vaultModel');
    const vault = await Vault.findByPk(req.params.id);
    if (!vault) {
      return res.status(404).json({ error: 'Vault not found' });
    }
    
    await vault.update(req.body);
    res.json(vault);
  } catch (error) {
    console.error('Error updating vault:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete vault
router.delete('/:id', async (req, res) => {
  try {
    const Vault = require('../models/vaultModel');
    const vault = await Vault.findByPk(req.params.id);
    if (!vault) {
      return res.status(404).json({ error: 'Vault not found' });
    }
    
    await vault.destroy();
    res.json({ message: 'Vault deleted successfully' });
  } catch (error) {
    console.error('Error deleting vault:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;