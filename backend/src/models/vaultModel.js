const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Vault = sequelize.define('Vault', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nftContract: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  tokenId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  fractionToken: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  totalSupply: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  creator: {
    type: DataTypes.STRING,
    allowNull: false,
  },
});

module.exports = Vault;