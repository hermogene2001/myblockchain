# Why Transactions Are Not From Blockchain

## ❌ **THE REAL REASON**

Your transactions are showing FAKE data because:

### **Problem 1: PostgreSQL Database Is NOT Running**
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

The backend needs a PostgreSQL database to store real transactions, but it's not running.

### **Problem 2: Smart Contracts Not Compiled**
```
Error: Cannot find module '../../../artifacts/contracts/VaultFactory.json'
```

The backend needs compiled smart contract ABIs to read blockchain events.

---

## 🔍 **What's Actually Happening**

```javascript
// frontend/components/TransactionHistory.js

const fetchTransactions = async () => {
  try {
    // Tries to fetch from backend API
    const response = await fetch(`/api/transactions/${account}`);
    
    // ❌ FAILS because backend is not running!
    if (!response.ok) {
      throw new Error('Failed to fetch transactions');
    }
    
    const data = await response.json();
    setTransactions(data); // ← Would use REAL data here
    
  } catch (error) {
    // ✅ FALLBACK: Shows FAKE mock data instead
    console.error('API failed, using mock data');
    const mockTransactions = [ /* hardcoded fake data */ ];
    setTransactions(mockTransactions);
  }
};
```

**Result:** You see fake transactions because the backend API call fails!

---

## 🛠️ **How To Fix It (Get Real Transactions)**

### Option 1: Quick Start (Recommended for Testing)

**Start PostgreSQL Database:**
```bash
docker run --name fractional-nft-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=fractional_nft \
  -p 5432:5432 \
  -d postgres:15
```

**Compile Smart Contracts:**
```bash
cd /home/hp/blockchain/nft
npx hardhat compile
```

**Start Backend Server:**
```bash
cd backend
npm start
```

**Expected Output:**
```
✓ Database connection established successfully.
✓ Database synchronized.
✓ Event listener started. Listening for VaultCreated events...
✓ Backend server running on port 3000
```

### Option 2: Without Docker (Manual PostgreSQL Install)

1. **Install PostgreSQL:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
```

2. **Create Database:**
```bash
sudo -u postgres psql
CREATE DATABASE fractional_nft;
CREATE USER postgres WITH PASSWORD 'password';
GRANT ALL PRIVILEGES ON DATABASE fractional_nft TO postgres;
\q
```

3. **Compile Contracts:**
```bash
npx hardhat compile
```

4. **Start Backend:**
```bash
cd backend
npm start
```

---

## 📊 **After Fixing: What Changes**

### BEFORE (Current State):
```
Frontend Request → Backend Fails → Show Fake Data ❌
```

**You see:**
- Hardcoded sample transactions
- Not from blockchain
- Not real

### AFTER (Fixed State):
```
Frontend Request → Backend Success → Query Database → Show REAL Data ✅
```

**You will see:**
- Real blockchain transactions
- From your wallet
- Actual buys, sells, redemptions
- Live from the network

---

## 🎯 **Quick Test**

After fixing, test with this command:

```bash
curl http://localhost:3000/api/transactions/0xYourWalletAddress
```

**Expected Response:**
```json
[]
```

(This means no transactions yet - which is correct for a fresh database!)

Then when you make a real transaction on blockchain, it will appear here!

---

## 💡 **Why It Was Designed This Way**

The code has a **fallback mechanism**:

1. **Try** to fetch real transactions from backend
2. **If fails**, show fake data so UI doesn't break
3. **When backend works**, automatically shows real data

This is good for development - the UI always works even if backend is down.

---

## 🚀 **Complete Setup Checklist**

To get REAL blockchain transactions:

- [ ] PostgreSQL installed and running
- [ ] Database `fractional_nft` created
- [ ] Smart contracts compiled (`npx hardhat compile`)
- [ ] Backend `.env` configured correctly
- [ ] Backend server running (`npm start`)
- [ ] Event listeners active
- [ ] Smart contracts deployed to network
- [ ] Made at least one real transaction

Once all checked, your transactions will be REAL! ✅

---

## 📝 **Current Status**

| Component | Status | Issue |
|-----------|--------|-------|
| Frontend UI | ✅ Working | Shows fake data |
| Backend API | ❌ Not Running | Database error |
| PostgreSQL | ❌ Not Running | Connection refused |
| Contracts Compiled | ❌ Not Done | Missing artifacts |
| Event Listeners | ⏸️ Waiting | Needs contracts |
| Real Transactions | ❌ No | All above required |

---

## 🔧 **Immediate Action Required**

**Minimum to see empty (but real) transactions:**

1. Start PostgreSQL (Docker or install)
2. Compile contracts: `npx hardhat compile`
3. Start backend: `cd backend && npm start`

**That's it!** The frontend will automatically show real data (even if empty).

---

**TL;DR:** Your transactions are fake because the backend server isn't running due to missing database. Start PostgreSQL and compile contracts, then backend will work and show real blockchain transactions!

---

**Last Updated**: March 8, 2026  
**Root Cause**: Backend offline → Falls back to mock data
