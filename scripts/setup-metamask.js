#!/usr/bin/env node

/**
 * Quick setup script for MetaMask integration
 * This script helps you get started quickly with MetaMask
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Setting up MetaMask Integration...\n');

// Step 1: Check if contracts are compiled
console.log('📦 Step 1/4: Checking if contracts are compiled...');
const artifactsDir = path.join(__dirname, '..', 'artifacts', 'contracts');
if (!fs.existsSync(artifactsDir)) {
  console.log('⚠️  Contracts not compiled. Compiling now...');
  try {
    execSync('npx hardhat compile', { stdio: 'inherit' });
    console.log('✅ Contracts compiled successfully!\n');
  } catch (error) {
    console.error('❌ Failed to compile contracts');
    process.exit(1);
  }
} else {
  console.log('✅ Contracts already compiled\n');
}

// Step 2: Copy ABIs to frontend
console.log('📋 Step 2/4: Copying contract ABIs to frontend...');
try {
  execSync('node scripts/copy-abis.js', { stdio: 'inherit' });
  console.log('✅ ABIs copied successfully!\n');
} catch (error) {
  console.error('⚠️  Failed to copy ABIs. You may need to deploy first.');
}

// Step 3: Check frontend .env.local
console.log('⚙️  Step 3/4: Checking frontend configuration...');
const envLocalPath = path.join(__dirname, '..', 'frontend', '.env.local');
if (!fs.existsSync(envLocalPath)) {
  console.log('⚠️  Creating frontend .env.local from template...');
  const envExample = fs.readFileSync(path.join(__dirname, '..', 'frontend', '.env.example'), 'utf8');
  fs.writeFileSync(envLocalPath, envExample);
  console.log('✅ Created frontend/.env.local\n');
} else {
  console.log('✅ Frontend .env.local exists\n');
}

// Step 4: Provide next steps
console.log('✅ Setup complete!\n');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('📖 NEXT STEPS:');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

console.log('1️⃣  Start Hardhat Node (in a new terminal):');
console.log('   npx hardhat node\n');

console.log('2️⃣  Deploy Contracts (in another terminal):');
console.log('   npx hardhat run scripts/deploy.js --network localhost\n');

console.log('3️⃣  Update Contract Addresses:');
console.log('   Edit frontend/.env.local with deployed addresses\n');

console.log('4️⃣  Start Frontend:');
console.log('   cd frontend');
console.log('   npm run dev\n');

console.log('5️⃣  Connect MetaMask:');
console.log('   - Open http://localhost:3000');
console.log('   - Click "Connect Wallet"');
console.log('   - Approve MetaMask connection\n');

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('📚 For detailed instructions, see: METAMASK_SETUP_GUIDE.md');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
