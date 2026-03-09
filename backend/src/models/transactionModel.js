const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Transaction = sequelize.define('Transaction', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  hash: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  type: {
    type: DataTypes.ENUM('buy', 'sell', 'redeem', 'create_vault'),
    allowNull: false,
  },
  account: {
    type: DataTypes.STRING,
    allowNull: false,
    index: true,
  },
  vaultId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  amount: {
    type: DataTypes.STRING, // Using string for big numbers
    allowNull: true,
  },
  price: {
    type: DataTypes.STRING, // Using string for big numbers
    allowNull: true,
  },
  totalCost: {
    type: DataTypes.STRING, // Using string for big numbers
    allowNull: true,
  },
  from: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  to: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  timestamp: {
    type: DataTypes.BIGINT,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('pending', 'confirmed'),
    defaultValue: 'pending',
  },
  blockNumber: {
    type: DataTypes.BIGINT,
    allowNull: true,
  },
  // Additional fields for specific transaction types
  nftContract: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  tokenId: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  fractionToken: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  listingId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  gasUsed: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  gasPrice: {
    type: DataTypes.STRING,
    allowNull: true,
  },
});

// Indexes for faster queries
Transaction.addHook('beforeSync', () => {
  sequelize.queryInterface.addIndex('Transactions', ['account']);
  sequelize.queryInterface.addIndex('Transactions', ['type']);
  sequelize.queryInterface.addIndex('Transactions', ['vaultId']);
  sequelize.queryInterface.addIndex('Transactions', ['timestamp']);
  sequelize.queryInterface.addIndex('Transactions', ['status']);
});

module.exports = Transaction;
