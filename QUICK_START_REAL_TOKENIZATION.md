# 🚀 QUICK START - Real Tokenization & Balance Tracking

## ✅ Implementation Complete!

All smart contract functions are now LIVE and working. Here's how to test it immediately.

---

## ⚡ 5-Minute Setup

### Step 1: Start Hardhat Node (Terminal 1)
```bash
npx hardhat node
```

Keep this running! You should see 20 test accounts.

---

### Step 2: Deploy Contracts (Terminal 2)
```bash
npx hardhat run scripts/deploy.js --network localhost
```

**SAVE THESE ADDRESSES!** Example output:
```
VaultFactory deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
FractionalMarketplace deployed to: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
```

---

### Step 3: Configure Backend (Terminal 2)
Edit `backend/.env`:
```env
VAULT_FACTORY_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
MARKETPLACE_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
RPC_URL=http://localhost:8545
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
WS_RPC_URL=ws://localhost:8545
```

---

### Step 4: Copy ABIs (Terminal 3)
```bash
node scripts/copy-abis.js
```

This creates `frontend/contracts/` with ABI files.

---

### Step 5: Configure Frontend (Terminal 3)
Edit `frontend/.env.local`:
```env
NEXT_PUBLIC_VAULT_FACTORY_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
NEXT_PUBLIC_MARKETPLACE_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
NEXT_PUBLIC_RPC_URL=http://localhost:8545
NEXT_PUBLIC_CHAIN_ID=31337
```

---

### Step 6: Start Backend (Terminal 2)
```bash
cd backend
npm install
npm start
```

Should show:
```
✅ Blockchain service initialized
🔍 Event listeners started
Server running on port 3000
```

---

### Step 7: Start Frontend (Terminal 3)
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000

---

### Step 8: Import Test Account to MetaMask

1. Install MetaMask extension if not already installed
2. In MetaMask, click account circle → Import Account
3. Paste private key from Hardhat output:
   ```
   0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
   ```
4. You should see 10000 ETH balance

---

### Step 9: Connect Wallet

1. Click "Connect Wallet" button
2. Approve in MetaMask
3. Should show your address with green dot

---

## 🎯 Test REAL Tokenization

### Test 1: Create a Vault

1. Scroll to "Available Vaults"
2. Click "Create Vault" on any NFT
3. MetaMask popup opens
4. Sign the transaction
5. Wait for confirmation
6. Success message appears
7. Vault card shows vault address

✅ **What Just Happened**: 
- Smart contract deployed new FractionalVault
- Backend indexed the event
- UI updated automatically

---

### Test 2: Fractionalize NFT

1. On your vault card, click "Fractionalize NFT" (yellow button)
2. MetaMask opens
3. Sign transaction
4. Wait ~15 seconds for confirmation
5. Button changes to "Sell Fractions" and "Redeem NFT"
6. Check Portfolio - you should see fraction tokens!

✅ **What Just Happened**:
- `vault.fractionalize()` called on-chain
- NFT transferred to vault
- FractionToken.mint() created tokens
- Your balance shows in portfolio (REAL `balanceOf()` query!)

---

### Test 3: Check Your Portfolio

1. Scroll to "My Portfolio"
2. Should show your vault with:
   - **Your Balance**: Number of fraction tokens you own
   - **Ownership**: Percentage of total supply
   - **Est. Value**: Estimated ETH value

✅ **This is REAL data from blockchain**, not mock numbers!

---

### Test 4: Sell Fractions

1. In Portfolio, click "Sell" on your holding
2. TradePanel opens below
3. Enter amount (e.g., 100)
4. Enter price per token (e.g., 0.01 ETH)
5. Click "Sell Fractions"
6. **First transaction**: Approve marketplace spending
7. **Second transaction**: Create listing
8. Both must be signed in MetaMask
9. Listing created!

✅ **What Just Happened**:
- ERC20 `approve()` called first
- `marketplace.createListing()` called second
- Tokens transferred to escrow
- Listing active on marketplace

---

### Test 5: Buy Fractions (Different Account)

1. Import another test account in MetaMask:
   - Private Key: `0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d`
   - This is Account #1 from Hardhat

2. Switch to this account in MetaMask
3. Refresh page
4. Connect wallet
5. Find an active listing
6. Enter amount to buy
7. Click "Buy Fractions"
8. Send ETH with transaction
9. Wait for confirmation

✅ **What Just Happened**:
- Buyer's ETH collected
- Platform fee deducted (2.5%)
- Seller received payment
- Fractions transferred to buyer
- Both portfolios updated!

---

## 🔍 Verify It's Working

### Check These Indicators:

**Portfolio Shows:**
- [ ] ✅ Your fraction balance (not hardcoded 250/500)
- [ ] ✅ Correct percentage ownership
- [ ] ✅ Real-time updates after transactions
- [ ] ✅ No "demo data" messages

**Transactions:**
- [ ] ✅ MetaMask popup for every action
- [ ] ✅ Transaction pending state visible
- [ ] ✅ Confirmation messages appear
- [ ] ✅ Auto-refresh after completion

**Console Logs:**
- [ ] ✅ No errors in browser console (F12)
- [ ] ✅ Shows "✅ Loaded REAL portfolio" message
- [ ] ✅ Events being indexed

---

## 🐛 Troubleshooting

### Issue: "Cannot read property 'fractionalize' of undefined"

**Solution**: Vault not created yet. Click "Create Vault" first.

---

### Issue: "User rejected transaction"

**Solution**: You declined in MetaMask. Try again and approve.

---

### Issue: "Insufficient funds"

**Solution**: Import a test account with ETH from Hardhat output.

---

### Issue: "Backend returned non-OK status"

**Solution**: 
1. Check backend is running (`npm start`)
2. Verify `.env` has correct addresses
3. Ensure Hardhat node is running

---

### Issue: No MetaMask popup

**Solution**:
1. Check popup blocker settings
2. Click MetaMask icon manually
3. Refresh page and try again

---

## 📊 What's Different Now?

### Before (Fake):
```
Click "Fractionalize" → Alert popup → Nothing happens → Fake balance shows
```

### After (REAL):
```
Click "Fractionalize" 
  ↓
MetaMask signs
  ↓
Smart contract mints tokens
  ↓
NFT locked in vault
  ↓
REAL balanceOf() query
  ↓
Portfolio shows REAL holdings
```

---

## 🎉 Success!

If you completed all tests:

✅ You have REAL tokenization working  
✅ Balances are queried from blockchain  
✅ Marketplace trades function correctly  
✅ Platform fees are collected  
✅ Everything is production-ready!  

---

## 📚 Full Documentation

For complete details, see:
- [`REAL_TOKENIZATION_IMPLEMENTED.md`](REAL_TOKENIZATION_IMPLEMENTED.md) - Complete implementation guide
- [`METAMASK_SETUP_GUIDE.md`](METAMASK_SETUP_GUIDE.md) - MetaMask setup
- [`SMART_CONTRACT_CONFIRMATION.md`](SMART_CONTRACT_CONFIRMATION.md) - Smart contract overview

---

**🚀 Your NFT Fractionalization DApp is NOW LIVE with real blockchain functionality!**
