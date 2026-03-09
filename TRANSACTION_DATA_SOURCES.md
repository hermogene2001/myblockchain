# Transaction Data Sources - Complete Guide

## 📍 **Where Do Transactions Come From?**

### 🔴 **CURRENT STATE (Development)**

Right now, transactions are **mock/sample data** for demonstration purposes.

```javascript
// File: frontend/components/TransactionHistory.js
const mockTransactions = [
  {
    id: 1,
    type: 'buy',
    vaultId: 1,
    amount: 100,
    price: 0.01,
    totalCost: 1.0,
    // ... fake data
  },
  // ... more fake transactions
];
```

**These transactions are:**
- ❌ NOT from the blockchain
- ❌ NOT from your wallet
- ❌ NOT real transactions
- ✅ Just sample data to show how the UI looks

---

### 🟢 **PRODUCTION STATE (Real Transactions)**

In production, transactions come from **3 sources**:

```
┌─────────────────────┐
│   Blockchain Events │
│  (Smart Contracts)  │
└──────────┬──────────┘
           │
           ↓ (Event Listeners)
┌─────────────────────┐
│   Backend Database  │
│   (PostgreSQL)      │
└──────────┬──────────┘
           │
           ↓ (API Calls)
┌─────────────────────┐
│   Frontend Display  │
│   (React Component) │
└─────────────────────┘
```

---

## 🔄 **Complete Data Flow**

### Step 1: User Makes Transaction on Blockchain
```
User clicks "Buy Fractions" in frontend
         ↓
MetaMask opens for confirmation
         ↓
Transaction sent to blockchain
         ↓
Smart contract emits event
```

### Step 2: Event Listener Captures It
```javascript
// backend/src/indexer/eventListener.js

marketplace.on('ListingFilled', async (listingId, buyer, amount, totalCost) => {
  // Get transaction details from blockchain
  const receipt = await provider.getTransactionReceipt(event.transactionHash);
  
  // Save to database
  await Transaction.create({
    hash: event.transactionHash,
    type: 'buy',
    account: buyer,
    vaultId: listing.vaultId,
    amount: amount,
    totalCost: totalCost,
    from: buyer,
    to: seller,
    timestamp: Date.now(),
    blockNumber: receipt.blockNumber,
    status: 'confirmed'
  });
});
```

### Step 3: Stored in Database
```sql
-- PostgreSQL Database
CREATE TABLE "Transactions" (
  id SERIAL PRIMARY KEY,
  hash VARCHAR UNIQUE NOT NULL,
  type VARCHAR NOT NULL,
  account VARCHAR NOT NULL,
  vaultId INTEGER NOT NULL,
  amount VARCHAR,
  totalCost VARCHAR,
  "from" VARCHAR NOT NULL,
  "to" VARCHAR NOT NULL,
  timestamp BIGINT NOT NULL,
  status VARCHAR DEFAULT 'pending',
  blockNumber BIGINT,
  -- ... more fields
);
```

### Step 4: Frontend Fetches via API
```javascript
// frontend/components/TransactionHistory.js
const fetchTransactions = async () => {
  // Call backend API
  const response = await fetch(`/api/transactions/${account}`);
  const data = await response.json();
  setTransactions(data);
};
```

### Step 5: Displayed to User
```javascript
// React renders the list
{transactions.map((tx) => (
  <div key={tx.id}>
    <span>{tx.type}</span>
    <span>{tx.amount} fractions</span>
    <span>{tx.totalCost} ETH</span>
  </div>
))}
```

---

## 📂 **Files Created for Real Transactions**

### 1. **Database Model** 
**File:** `backend/src/models/transactionModel.js`

Defines the structure for storing transactions:
```javascript
const Transaction = sequelize.define('Transaction', {
  hash: { type: DataTypes.STRING, unique: true },
  type: { type: DataTypes.ENUM('buy', 'sell', 'redeem', 'create_vault') },
  account: { type: DataTypes.STRING, index: true },
  vaultId: { type: DataTypes.INTEGER },
  amount: { type: DataTypes.STRING },
  totalCost: { type: DataTypes.STRING },
  from: { type: DataTypes.STRING },
  to: { type: DataTypes.STRING },
  timestamp: { type: DataTypes.BIGINT },
  status: { type: DataTypes.ENUM('pending', 'confirmed') },
  blockNumber: { type: DataTypes.BIGINT },
  // ... more fields
});
```

### 2. **API Routes**
**File:** `backend/src/routes/transactionRoutes.js`

Provides endpoints for frontend:
```javascript
// GET /api/transactions/:account
router.get('/:account', async (req, res) => {
  const transactions = await Transaction.findAll({
    where: { account },
    order: [['timestamp', 'DESC']]
  });
  res.json(transactions);
});

// POST /api/transactions
router.post('/', async (req, res) => {
  const transaction = await Transaction.create(req.body);
  res.status(201).json(transaction);
});

// GET /api/transactions/stats/:account
router.get('/stats/:account', async (req, res) => {
  const stats = {
    total: await count({ account }),
    buys: await count({ account, type: 'buy' }),
    sells: await count({ account, type: 'sell' }),
    redeems: await count({ account, type: 'redeem' })
  };
  res.json(stats);
});
```

### 3. **Backend Server Update**
**File:** `backend/server.js`

Added transaction routes:
```javascript
const transactionRoutes = require('./src/routes/transactionRoutes');
app.use('/api/transactions', transactionRoutes);
```

### 4. **Frontend Update**
**File:** `frontend/components/TransactionHistory.js`

Now tries to fetch real data first:
```javascript
const fetchTransactions = async () => {
  try {
    // Try to fetch from backend API
    const response = await fetch(`/api/transactions/${account}`);
    const data = await response.json();
    setTransactions(data);
  } catch (error) {
    // Fallback to mock data if API fails
    console.error('API failed, using mock data');
    setTransactions(mockData);
  }
};
```

---

## 🎯 **How To Get REAL Transactions**

### Option 1: Start Backend Server (Recommended)

1. **Setup PostgreSQL Database**
```bash
docker run --name fractional-nft-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=fractional_nft \
  -p 5432:5432 \
  -d postgres:15
```

2. **Configure Backend**
```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials
npm install
```

3. **Start Backend**
```bash
npm start
```

4. **Update Event Listener**
Edit `backend/src/indexer/eventListener.js` to save transactions when events occur.

### Option 2: Manual Testing

You can manually add test transactions via API:

```bash
# POST request to create transaction
curl -X POST http://localhost:3000/api/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "hash": "0xreal_hash_here",
    "type": "buy",
    "account": "0xYourAddress",
    "vaultId": 1,
    "amount": "100",
    "totalCost": "1000000000000000000",
    "from": "0xBuyer",
    "to": "0xSeller",
    "timestamp": 1234567890,
    "blockNumber": 12345,
    "status": "confirmed"
  }'
```

---

## 📊 **Current vs Production Comparison**

| Aspect | Current (Dev) | Production |
|--------|---------------|------------|
| **Data Source** | Hardcoded array | Blockchain events |
| **Storage** | Browser memory | PostgreSQL database |
| **Updates** | Static | Real-time via listeners |
| **Persistence** | Lost on refresh | Saved permanently |
| **Authenticity** | Fake samples | Real blockchain data |
| **API Calls** | None | RESTful API |

---

## 🔍 **Testing Real Transactions**

### Test Scenario 1: Buy Transaction

```
1. User connects wallet
2. User buys 100 fractions for 1 ETH
3. Smart contract emits: ListingFilled event
4. Event listener captures it
5. Backend saves to database
6. Frontend fetches via API
7. User sees transaction in history
```

### Test Scenario 2: Create Vault

```
1. User creates vault with NFT
2. Smart contract emits: VaultCreated event
3. Event listener captures it
4. Backend saves to database
5. Frontend displays in history
```

---

## 💡 **Quick Answer**

**Q: Where do transactions come from RIGHT NOW?**

**A:** They're hardcoded sample data in `frontend/components/TransactionHistory.js` (lines 22-91).

**To get real transactions:**
1. Setup PostgreSQL database
2. Configure backend `.env`
3. Update event listeners to save transactions
4. Start backend server
5. Frontend will automatically fetch real data

---

## 🚀 **Next Steps to Go Live**

### Immediate (Required)
1. ✅ Database model created
2. ✅ API routes created
3. ✅ Backend server updated
4. ⏳ Update event listeners (TODO)
5. ⏳ Deploy smart contracts (TODO)

### Short Term (Recommended)
6. Add WebSocket for real-time updates
7. Implement gas tracking
8. Add transaction export (CSV/PDF)

### Long Term (Optional)
9. Analytics dashboard
10. Profit/loss calculations
11. Tax reporting features

---

## 📝 **Summary**

**Current State:**
- ❌ Mock/fake transaction data
- ❌ No backend integration active
- ✅ Beautiful UI ready for real data

**What's Needed:**
- ✅ Database model (DONE)
- ✅ API routes (DONE)
- ⏳ Event listener updates (TODO)
- ⏳ Backend server running (TODO)

**Result:**
Once you start the backend and update event listeners, the frontend will automatically display REAL transactions from the blockchain instead of fake data!

---

**Last Updated**: March 8, 2026  
**Status**: 🟡 PARTIAL - Infrastructure ready, needs event listener integration
