#!/usr/bin/env node

/**
 * Script to copy contract ABIs from artifacts to frontend/contracts
 * This ensures the frontend has access to the latest contract ABIs
 */

const fs = require('fs');
const path = require('path');

// Source and destination directories
const ARTIFACTS_DIR = path.join(__dirname, '..', 'artifacts', 'contracts');
const FRONTEND_CONTRACTS_DIR = path.join(__dirname, '..', 'frontend', 'contracts');

// Contracts to copy
const CONTRACTS = [
  'VaultFactory',
  'FractionalVault',
  'FractionToken',
  'FractionalMarketplace'
];

// Ensure destination directory exists
if (!fs.existsSync(FRONTEND_CONTRACTS_DIR)) {
  fs.mkdirSync(FRONTEND_CONTRACTS_DIR, { recursive: true });
  console.log('Created frontend/contracts directory');
}

// Copy each contract's ABI
CONTRACTS.forEach(contractName => {
  const sourcePath = path.join(ARTIFACTS_DIR, `${contractName}.sol`, `${contractName}.json`);
  const destPath = path.join(FRONTEND_CONTRACTS_DIR, `${contractName}.json`);

  if (fs.existsSync(sourcePath)) {
    const artifact = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
    
    // Create a clean ABI file with just the ABI and contract name
    const abiData = {
      contractName: contractName,
      abi: artifact.abi
    };

    fs.writeFileSync(destPath, JSON.stringify(abiData, null, 2));
    console.log(`✓ Copied ${contractName} ABI`);
  } else {
    console.error(`✗ Contract not found: ${sourcePath}`);
    console.error('  Make sure you have compiled the contracts first.');
  }
});

console.log('\nABI copy complete!');
console.log('Next steps:');
console.log('1. Deploy your contracts to get addresses');
console.log('2. Update NEXT_PUBLIC_VAULT_FACTORY_ADDRESS and NEXT_PUBLIC_MARKETPLACE_ADDRESS in frontend/.env.local');
