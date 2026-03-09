# Complete Blockchain Integration Guide

## 🎯 **Current Status**

✅ **Smart Contracts**: Compiled and ready  
✅ **Database Model**: Created  
✅ **API Routes**: Configured  
⏳ **PostgreSQL**: Needs installation  
⏳ **Event Listeners**: Ready, waiting for blockchain  

---

## 📋 **Step-by-Step: Full Blockchain Integration**

### **Step 1: Install & Setup PostgreSQL**

#### Option A: Using Docker (Recommended)
```bash
# Start PostgreSQL container
docker run --name fractional-nft-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=fractional_nft \
  -p 5432:5432 \
  -d postgres:15

# Verify it's running
docker ps | grep fractional-nft-db
```

#### Option B: Manual Installation (Ubuntu/WSL)
```bash
# Install PostgreSQL
sudo apt update
sudo apt install postgresql postgresql-contrib

# Start service
sudo service postgresql start

# Create database
sudo -u postgres psql
CREATE DATABASE fractional_nft;
\q

# Test connection
psql -U postgres -d fractional_nft
```

---

### **Step 2: Deploy Smart Contracts to Local Blockchain**

```bash
# Start Hardhat node (in one terminal)
cd /home/hp/blockchain/nft
npx hardhat node

# In another terminal, deploy contracts
cd /home/hp/blockchain/nft
npx hardhat run scripts/deploy.js --network localhost

# Copy the deployed addresses!
# Example output:
# VaultFactory deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
# FractionalMarketplace deployed to: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
```

---

### **Step 3: Update Backend Environment**

Edit `/home/hp/blockchain/nft/backend/.env`:

```env
# Database Configuration
DATABASE_URL=postgresql://postgres:password@localhost:5432/fractional_nft
DB_USER=postgres
DB_PASSWORD=password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=fractional_nft

# Blockchain Configuration (UPDATE WITH YOUR DEPLOYED ADDRESSES!)
RPC_URL=http://localhost:8545
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
VAULT_FACTORY_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
MARKETPLACE_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512

# Server Configuration
PORT=3000
NODE_ENV=development
```

---

### **Step 4: Start Backend Server**

```bash
cd /home/hp/blockchain/nft/backend
npm start
```

**Expected Output:**
```
✓ Database connection established successfully.
✓ Database synchronized.
📦 Event listener started. Listening for VaultCreated events...
✅ Event listener active.
Backend server running on port 3000
Health check: http://localhost:3000/health
```

---

### **Step 5: Make Real Transactions**

Now interact with your DApp:

1. **Open Frontend**: http://localhost:3003
2. **Connect MetaMask** to Hardhat network
3. **Create a Vault**:
   - Select NFT
   - Set total supply
   - Confirm transaction in MetaMask
4. **Buy/Sell Fractions**: Use the marketplace

**Every transaction will be:**
- ✅ Recorded on blockchain
- ✅ Captured by event listeners
- ✅ Saved to PostgreSQL database
- ✅ Displayed in Transaction History

---

## 🔍 **How Real Blockchain Integration Works**

### **Architecture Flow:**

```
User Action (Frontend)
    ↓
MetaMask Confirmation
    ↓
Blockchain Transaction
    ↓
Smart Contract Event Emitted
    ↓
Event Listener Captures It
    ↓
Saves to PostgreSQL Database
    ↓
Frontend Fetches via API
    ↓
User Sees REAL Transaction ✅
```

---

### **Event Listener Code:**

```javascript
// backend/src/indexer/eventListener.js

// Listen for VaultCreated events
vaultFactory.on('VaultCreated', async (vaultAddress, nftContract, tokenId, creator, event) => {
  // Get vault details from blockchain
  const vaultContract = new ethers.Contract(vaultAddress, abi, provider);
  const totalSupply = await vaultContract.totalSupply();
  
  // Save to database
  await Transaction.create({
    hash: event.log.transactionHash,      // Real blockchain hash
    type: 'create_vault',
    account: creator,                      // User's wallet address
    vaultId: parseInt(event.log.blockNumber),
    nftContract,
    tokenId: tokenId.toString(),
    from: creator,
    to: vaultAddress,
    timestamp: Date.now(),
    blockNumber: parseInt(event.log.blockNumber),
    status: 'confirmed'
  });
  
  console.log(`✅ Real transaction saved!`);
});
```

---

## 🧪 **Testing Real Blockchain Integration**

### **Test 1: Check Database Connection**
```bash
curl http://localhost:3000/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-03-08T..."
}
```

### **Test 2: Check API Endpoint**
```bash
curl http://localhost:3000/api/transactions/0xYourWalletAddress
```

**Expected Response:**
```json
[]
```
(Empty array = correct! No transactions yet)

### **Test 3: Make Real Transaction**

1. Go to frontend: http://localhost:3003
2. Connect wallet
3. Create vault or buy fractions
4. Wait for confirmation
5. Refresh page
6. Check Transaction History - should show real data!

---

## 📊 **What Changes After Integration**

### BEFORE (Current):
```
Frontend → API Fails → Show Fake Data ❌
```

**You see:**
- Hardcoded sample transactions
- Not from blockchain
- Not real

### AFTER (Integrated):
```
User makes transaction → Blockchain emits event → 
Listener captures → Saves to DB → Frontend displays ✅
```

**You see:**
- Real blockchain transactions
- From your wallet
- Actual buys, sells, redemptions
- Live from the network

---

## 🎯 **Quick Checklist**

To get REAL blockchain transactions:

- [ ] PostgreSQL installed and running
- [ ] Database `fractional_nft` created
- [ ] Hardhat node running (`npx hardhat node`)
- [ ] Contracts deployed (`npx hardhat run scripts/deploy.js --network localhost`)
- [ ] Backend `.env` updated with deployed addresses
- [ ] Backend server running (`npm start`)
- [ ] Frontend connected to correct network
- [ ] Made at least one real transaction

**Once all checked, your transactions will be 100% REAL from the blockchain!** ✅

---

## 💡 **Production Deployment**

For production (not local testing):

### 1. **Use Testnet/Mainnet**
```bash
# Deploy to Goerli testnet
npx hardhat run scripts/deploy.js --network goerli

# Update .env with real addresses
VAULT_FACTORY_ADDRESS=0xRealDeployedAddress
MARKETPLACE_ADDRESS=0xRealDeployedAddress
```

### 2. **Use Infura/Alchemy Provider**
```javascript
// backend/src/indexer/eventListener.js
const provider = new ethers.JsonRpcProvider(
  `https://goerli.infura.io/v3/YOUR_INFURA_KEY`
);
```

### 3. **Continuous Event Listening**
Use WebSocket provider for real-time updates:
```javascript
const provider = new ethers.WebSocketProvider(
  `wss://goerli.infura.io/ws/v3/YOUR_INFURA_KEY`
);
```

---

## 🚀 **Current Implementation Status**

| Component | Status | Notes |
|-----------|--------|-------|
| Smart Contracts | ✅ Complete | Compiled, ready to deploy |
| Database Model | ✅ Complete | Transaction model created |
| API Routes | ✅ Complete | RESTful endpoints ready |
| Event Listeners | ✅ Complete | Code ready, needs deployment |
| PostgreSQL | ⏳ Pending | Needs installation |
| Contract Deployment | ⏳ Pending | Needs to be deployed |
| Backend Server | ⏳ Pending | Waiting for above |
| **REAL Transactions** | ⏳ Pending | Will work after setup |

---

## 📝 **Next Actions Required**

**To complete blockchain integration:**

1. **Install PostgreSQL** (choose Docker or manual)
2. **Start Hardhat node**: `npx hardhat node`
3. **Deploy contracts**: `npx hardhat run scripts/deploy.js --network localhost`
4. **Update backend/.env** with deployed addresses
5. **Start backend**: `cd backend && npm start`
6. **Make a transaction** on frontend
7. **See REAL data** in Transaction History!

---

## 🎉 **Expected Result**

After completing setup:

```
✅ Database: Connected to PostgreSQL
✅ Blockchain: Listening to real events
✅ Backend: Capturing transactions
✅ Frontend: Displaying REAL blockchain data
✅ Users: Seeing their actual transactions from wallet
```

**Your DApp will be fully integrated with real blockchain transactions!** 🚀

---

**Last Updated**: March 8, 2026  
**Status**: 🟡 READY FOR FINAL SETUP - Just need PostgreSQL + deployment
