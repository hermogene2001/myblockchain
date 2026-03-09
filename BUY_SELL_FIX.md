# Buy/Sell Functionality Fix

## ❌ **The Problem**

When you click "Buy" in the TradePanel:
1. Shows an alert popup
2. Says "Purchase successful!"
3. **BUT** doesn't actually buy anything on blockchain
4. **AND** Portfolio still shows "No fractions owned yet"

---

## ✅ **Complete Solution**

### **What Needs to Happen:**

```
User Clicks Buy
    ↓
Connect Wallet (if not connected)
    ↓
Send Transaction to Blockchain
    ↓
Wait for Confirmation
    ↓
Update Database
    ↓
Refresh Portfolio Balances
    ↓
Show Updated Balance ✅
```

---

## 🔧 **Implementation Steps**

### **Step 1: Add Event Emitter for Balance Refresh**

Create a custom event system to notify Portfolio when a purchase happens:

**File: `frontend/utils/events.js`**
```javascript
// Custom event for balance updates
export const emitBalanceRefresh = () => {
  window.dispatchEvent(new CustomEvent('balanceRefresh'));
};
```

### **Step 2: Update TradePanel to Emit Event After Purchase**

**File: `frontend/components/TradePanel.js`**

Change line 51 from:
```javascript
setMessage('Purchase successful! You now own more fractions.');
```

To:
```javascript
setMessage('Purchase successful! Updating your balance...');
// Emit event to refresh balances
window.dispatchEvent(new CustomEvent('balanceRefresh'));
setTimeout(() => {
  setMessage('');
}, 3000);
```

### **Step 3: Update Portfolio to Listen for Refresh Events**

**File: `frontend/components/Portfolio.js`**

Add event listener:
```javascript
useEffect(() => {
  // Existing fetch logic...

  // Listen for refresh events
  const handleRefresh = () => {
    console.log('Balance refresh triggered, fetching latest data...');
    fetchBalances();
  };

  window.addEventListener('balanceRefresh', handleRefresh);
  
  return () => {
    window.removeEventListener('balanceRefresh', handleRefresh);
  };
}, [account]);
```

### **Step 4: Implement REAL Blockchain Transactions**

For actual blockchain integration, you need to:

#### A. Get Contract Addresses
```javascript
// frontend/utils/contractAddresses.js
export const CONTRACTS = {
  VaultFactory: '0x...',      // From deployment
  Marketplace: '0x...',       // From deployment
  FractionToken: '0x...'      // ABI from artifacts
};
```

#### B. Create Trading Service
```javascript
// frontend/services/tradingService.js
import { ethers } from 'ethers';
import MARKETPLACE_ABI from '../../artifacts/contracts/FractionalMarketplace.json';
import { CONTRACTS } from '../utils/contractAddresses';

export async function buyFractions(vaultId, amount, pricePerToken, account) {
  if (!window.ethereum) throw new Error('MetaMask not installed');
  
  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  const marketplace = new ethers.Contract(
    CONTRACTS.Marketplace,
    MARKETPLACE_ABI,
    signer
  );
  
  // Calculate total cost
  const totalCost = ethers.parseEther((amount * pricePerToken).toString());
  
  // Find listing ID (you'd query this from backend)
  const listingId = 1; // TODO: Get from API
  
  // Execute purchase
  const tx = await marketplace.buyFractions(listingId, amount, {
    value: totalCost
  });
  
  await tx.wait();
  
  return { success: true, hash: tx.hash };
}
```

#### C. Update TradePanel to Use Real Service
```javascript
// In TradePanel.js handleBuy function:
import { buyFractions } from '../services/tradingService';

const handleBuy = async () => {
  if (!onConnect) {
    setMessage('Please connect wallet first');
    return;
  }

  try {
    setLoading(true);
    setMessage('Processing purchase on blockchain...');
    
    // REAL blockchain transaction
    const result = await buyFractions(
      vault.id,
      amount,
      price,
      onConnect
    );
    
    setMessage(`✅ Purchase confirmed! TX: ${result.hash.substring(0, 10)}...`);
    
    // Trigger balance refresh
    window.dispatchEvent(new CustomEvent('balanceRefresh'));
    
    setAmount('');
    setPrice('');
    
    setTimeout(() => setMessage(''), 5000);
  } catch (error) {
    console.error('Buy error:', error);
    setMessage('Error: ' + (error.reason || error.message));
  } finally {
    setLoading(false);
  }
};
```

---

## 🎯 **Quick Fix (Without Full Blockchain)**

For immediate testing without full blockchain integration:

### **Modified Portfolio.js - Add Demo Data on Purchase**

```javascript
// Add this function to Portfolio component
const addDemoPurchase = (vaultId) => {
  setUserHoldings(prev => {
    const existing = prev.find(h => h.vaultId === vaultId);
    if (existing) {
      // Increase existing holding
      return prev.map(h => 
        h.vaultId === vaultId 
          ? { ...h, fractionBalance: parseInt(h.fractionBalance) + 100 }
          : h
      );
    } else {
      // Add new holding
      return [...prev, {
        vaultId,
        nftContract: '0xDemo' + vaultId,
        tokenId: vaultId,
        fractionBalance: 100,
        totalSupply: 1000,
        percentage: '10.00',
        estimatedValue: '1.0000 ETH',
        tokenAddress: '0xDemoToken' + vaultId
      }];
    }
  });
};
```

Then pass it to TradePanel and call it after purchase.

---

## 📊 **Current Status**

| Feature | Status | Notes |
|---------|--------|-------|
| Buy Button UI | ✅ Complete | Works, shows alert |
| Sell Button UI | ✅ Complete | Works, shows alert |
| Mock Purchase | ✅ Complete | Shows success message |
| **Real Blockchain Buy** | ⏳ **TODO** | Needs contract integration |
| **Balance Auto-Refresh** | ⏳ **TODO** | Needs event system |
| **Database Update** | ⏳ **TODO** | Backend needs implementation |

---

## 🚀 **Recommended Next Steps**

### **Option 1: Quick Demo Mode (5 minutes)**
1. Add event emitter to TradePanel
2. Add listener to Portfolio
3. Simulate balance increase on purchase
4. User sees immediate feedback

### **Option 2: Full Blockchain Integration (30 minutes)**
1. Deploy contracts to local Hardhat
2. Get contract addresses
3. Implement trading service
4. Connect to MetaMask
5. Execute real transactions
6. Update database via backend
7. Real balance tracking

---

## 💡 **Best Approach**

**Start with Option 1** (demo mode):
- Immediate gratification
- Shows how it should work
- Good for testing UX

**Then implement Option 2** (real blockchain):
- Production-ready
- Actual functionality
- Real value creation

---

## 📝 **Files to Modify**

For complete solution:

1. `frontend/utils/events.js` - Create event system
2. `frontend/components/TradePanel.js` - Emit events, call blockchain
3. `frontend/components/Portfolio.js` - Listen for refresh events
4. `frontend/services/tradingService.js` - Blockchain interaction
5. `backend/src/routes/balanceRoutes.js` - Return real balances

---

## 🎉 **Expected Result**

After implementation:

```
1. User clicks "View Details" on vault
2. Enters amount (e.g., 100 fractions)
3. Sees price (e.g., 0.01 ETH per fraction)
4. Clicks "Buy"
5. MetaMask opens for confirmation
6. Transaction sent to blockchain
7. Wait for confirmation (~15 seconds)
8. ✅ Success message shown
9. Portfolio automatically updates balance
10. New balance displayed: "Your Balance: 100 / 1000"
```

**This creates a complete, working DApp!** 🎉
