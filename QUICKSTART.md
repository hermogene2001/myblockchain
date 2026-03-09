# Quick Start Guide - Fractional NFT DApp v2.0

This guide will help you get the improved Fractional NFT DApp up and running quickly.

## Prerequisites

- Node.js v18+ (v20 recommended)
- PostgreSQL 13+
- MetaMask browser extension
- Git

## Quick Setup (5 minutes)

### Step 1: Install Dependencies

```bash
# Root dependencies
npm install

# Backend dependencies
cd backend
npm install

# Frontend dependencies  
cd ../frontend
npm install
cd ..
```

### Step 2: Setup PostgreSQL Database

```bash
# Create database
psql -U postgres
CREATE DATABASE fractional_nft;
\q

# Or use Docker
docker run --name fractional-nft-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=fractional_nft \
  -p 5432:5432 \
  -d postgres:15
```

### Step 3: Configure Environment

**Backend** (`backend/.env`):
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/fractional_nft
RPC_URL=http://localhost:8545
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
VAULT_FACTORY_ADDRESS=DEPLOYED_ADDRESS_HERE
MARKETPLACE_ADDRESS=DEPLOYED_ADDRESS_HERE
PORT=3000
NODE_ENV=development
```

**Frontend** (`frontend/.env.local`):
```env
NEXT_PUBLIC_VAULT_FACTORY_ADDRESS=DEPLOYED_ADDRESS_HERE
NEXT_PUBLIC_MARKETPLACE_ADDRESS=DEPLOYED_ADDRESS_HERE
NEXT_PUBLIC_RPC_URL=http://localhost:8545
```

### Step 4: Start Local Blockchain

```bash
npx hardhat node
```

Keep this terminal open. The blockchain will run with default accounts funded with test ETH.

### Step 5: Deploy Smart Contracts

In a new terminal:

```bash
npx hardhat run scripts/deploy.js --network localhost
```

Copy the deployed addresses and update your `.env` files in Step 3.

Example output:
```
VaultFactory deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
FractionalMarketplace deployed to: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
```

### Step 6: Start Backend Server

```bash
cd backend
npm start
```

You should see:
```
Database connection established successfully.
Database synchronized.
Event listener started. Listening for VaultCreated events...
Backend server running on port 3000
Health check: http://localhost:3000/health
```

### Step 7: Start Frontend

In a new terminal:

```bash
cd frontend
npm run dev
```

Visit `http://localhost:3001` in your browser.

### Step 8: Connect MetaMask

1. Open MetaMask
2. Add Hardhat Network:
   - Network Name: Hardhat
   - RPC URL: http://localhost:8545
   - Chain ID: 31337
   - Currency Symbol: ETH
3. Import Account #1 from Hardhat (private key shown in node terminal)
4. Switch to Hardhat network

## Testing the Application

### Create Your First Fractional Vault

1. **Get Test NFT**: 
   - Use a testnet like Goerli or Sepolia
   - Or mint a mock NFT on local Hardhat network

2. **Create Vault**:
   - Click "Create Vault" on the frontend
   - Enter NFT contract address and token ID
   - Set total supply (e.g., 1000 fractions)
   - Confirm transaction in MetaMask

3. **Fractionalize**:
   - After vault creation, click "Fractionalize"
   - Approve NFT transfer
   - Confirm transaction
   - You'll receive fraction tokens!

4. **Trade Fractions**:
   - Go to Marketplace tab
   - List your fraction tokens for sale
   - Set price per token
   - Other users can buy fractions

### Using the API

```bash
# Get all vaults
curl http://localhost:3000/api/vaults

# Get specific vault
curl http://localhost:3000/api/vaults/1

# Health check
curl http://localhost:3000/health
```

### Running Tests

```bash
# Run all tests
npx hardhat test

# Run specific test file
npx hardhat test test/FractionalVault.improved.test.js

# Run with gas reporting
REPORT_GAS=true npx hardhat test
```

## Common Issues & Solutions

### Issue: Database Connection Error
**Solution**: Make sure PostgreSQL is running:
```bash
# Linux/Mac
sudo systemctl status postgresql

# Windows
services.msc | findstr postgres
```

### Issue: MetaMask Not Connecting
**Solution**: 
1. Clear MetaMask cache
2. Re-add Hardhat network
3. Reset account in MetaMask settings

### Issue: Deployment Fails
**Solution**: 
1. Ensure Hardhat node is running
2. Check you have test ETH in deployer account
3. Verify Hardhat config has localhost network

### Issue: Tests Failing
**Solution**: Some old tests need updating for new interfaces. Focus on:
- `test/FractionalVault.improved.test.js` ✅
- `test/FractionalMarketplace.test.js` ✅

## Next Steps

1. **Explore the Code**: Check out `IMPROVEMENTS.md` for detailed changes
2. **Customize**: Modify fee structures, add features
3. **Deploy to Testnet**: Try Goerli or Sepolia
4. **Build Features**: Add analytics, improve UI, etc.

## Development Tips

### Hot Reload
- Backend: Auto-reloads on file changes
- Frontend: Next.js hot reload enabled
- Contracts: Recompile with `npx hardhat compile`

### Debugging
```bash
# Hardhat console logging
npx hardhat console --network localhost

# Backend debug logs
DEBUG=* npm start
```

### Gas Optimization
```bash
# Report gas usage
npx hardhat test --gas-reporter
```

## Security Notes

⚠️ **WARNING**: This is for development/testing only!

Before production deployment:
1. Audit smart contracts
2. Use secure private key management
3. Deploy multi-sig wallet
4. Add rate limiting
5. Implement proper monitoring
6. Use production database
7. Enable HTTPS
8. Add authentication

## Support

For issues or questions:
1. Check `IMPROVEMENTS.md` for detailed documentation
2. Review test files for usage examples
3. Check Hardhat/Next.js documentation

---

**Happy Building! 🚀**
