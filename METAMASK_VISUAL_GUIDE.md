# 🦊 MetaMask Integration - Visual Guide

## Quick Navigation
- **Setup**: See [METAMASK_SETUP_GUIDE.md](METAMASK_SETUP_GUIDE.md)
- **Complete Guide**: See [METAMASK_INTEGRATION.md](METAMASK_INTEGRATION.md)
- **Quick Start**: See [METAMASK_QUICK_START.md](METAMASK_QUICK_START.md)

---

## 🎯 What You Get

### Before (Basic Connection)
```
[Connect Wallet] → MetaMask → Connected: 0x123...4567
```

### After (Enhanced Integration)
```
[Connect Wallet] 
    ↓
MetaMask Popup
    ↓
Auto Network Check
    ↓
Switch to Hardhat (if needed)
    ↓
✅ Green Status | 0x123...4567 | [Disconnect]
    ↓
Real-time Updates | Error Handling | Balance Display
```

---

## 📁 File Structure

```
frontend/
├── components/
│   ├── WalletConnect.js          ← Enhanced with auto-switch
│   └── MetaMaskExample.js        ← Usage examples
├── hooks/
│   └── useWallet.js              ← Complete wallet state
├── utils/
│   └── contract.js               ← Contract utilities
└── contracts/                    ← ABI files (auto-generated)
    ├── VaultFactory.json
    ├── FractionalVault.json
    ├── FractionToken.json
    └── FractionalMarketplace.json

scripts/
├── copy-abis.js                  ← Copies ABIs to frontend
└── setup-metamask.js             ← Automated setup

root/
├── METAMASK_SETUP_GUIDE.md       ← Step-by-step guide
├── METAMASK_INTEGRATION.md       ← Complete documentation
└── METAMASK_QUICK_START.md       ← Quick reference
```

---

## 🔧 Setup Flow

```mermaid
graph TB
    A[Install MetaMask] --> B[npx hardhat node]
    B --> C[Deploy Contracts]
    C --> D[node scripts/copy-abis.js]
    D --> E[Edit .env.local]
    E --> F[Import Test Account]
    F --> G[cd frontend && npm run dev]
    G --> H[Click Connect Wallet]
    H --> I[Approve in MetaMask]
    I --> J[Start Building!]
```

---

## 🎨 UI Components

### WalletConnect Button States

#### Not Connected
```
┌─────────────────────┐
│  Connect Wallet     │  ← Blue button
└─────────────────────┘
```

#### Connecting...
```
┌─────────────────────┐
│   Connecting...     │  ← Gray, disabled
└─────────────────────┘
```

#### Connected (Correct Network)
```
┌──────────────────────────────┐
│ ● 0x123...4567  [Disconnect] │  ← Green dot
└──────────────────────────────┘
```

#### Connected (Wrong Network)
```
┌─────────────────────────────────────┐
│ 🟡 0x123...4567  Wrong Network      │  ← Yellow dot
└─────────────────────────────────────┘
```

#### Error State
```
┌─────────────────────┐
│ ❌ Failed to connect │  ← Red notification
└─────────────────────┘
```

---

## 💻 Code Examples

### 1. Simple Connect Button
```jsx
import { useWallet } from './hooks/useWallet';

function MyComponent() {
  const { account, connect, disconnect } = useWallet();

  return (
    <div>
      {!account ? (
        <button onClick={connect}>Connect Wallet</button>
      ) : (
        <button onClick={disconnect}>Disconnect</button>
      )}
    </div>
  );
}
```

### 2. Create Vault Transaction
```jsx
const handleCreateVault = async () => {
  try {
    const signer = await provider.getSigner();
    const factory = getVaultFactoryContract(signer);
    
    // Send transaction
    const tx = await factory.createVault(nftAddress, tokenId);
    
    // Wait for confirmation
    await tx.wait();
    
    console.log('✅ Vault created!');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
};
```

### 3. Buy Fractions with ETH
```jsx
const handleBuy = async () => {
  const signer = await provider.getSigner();
  const vault = getFractionalVaultContract(vaultAddress, signer);
  
  const tx = await vault.buyFractions({
    value: parseEther('0.5') // Send 0.5 ETH
  });
  
  await tx.wait();
};
```

---

## 🔍 Feature Comparison

| Feature | Basic | Enhanced ✅ |
|---------|-------|-------------|
| Connect Wallet | ✓ | ✓ |
| Display Address | ✓ | ✓ |
| Network Detection | ✗ | ✓ Auto-switch |
| Account Changes | ✗ | ✓ Real-time |
| Error Messages | Basic | User-friendly |
| Loading States | ✗ | ✓ |
| Installation Help | ✗ | ✓ |
| Status Indicators | ✗ | ✓ Color-coded |
| Disconnect | ✗ | ✓ |
| Balance Check | ✗ | ✓ |

---

## 🚀 Command Reference

### Development Commands
```bash
# Compile contracts
npx hardhat compile

# Start local blockchain
npx hardhat node

# Deploy contracts
npx hardhat run scripts/deploy.js --network localhost

# Copy ABIs to frontend
node scripts/copy-abis.js

# Start frontend
cd frontend
npm run dev
```

### If NPM Scripts Available
```bash
npm run compile      # Compile contracts
npm run node         # Start local node
npm run deploy       # Deploy contracts
npm run copy-abis    # Copy ABIs
npm run setup-metamask  # Full setup
```

---

## 🎯 Testing Checklist

### Pre-flight Checks
```
☐ MetaMask installed
☐ Hardhat node running (port 8545)
☐ Test account imported (10000 ETH)
☐ Contracts deployed
☐ .env.local configured
☐ ABIs copied to frontend/contracts/
☐ Frontend server running (port 3000)
```

### Connection Tests
```
☐ Click "Connect Wallet"
☐ MetaMask popup appears
☐ Approve connection
☐ Address displays correctly
☐ Green status indicator shows
☐ No error messages
```

### Network Tests
```
☐ Switch to Ethereum Mainnet manually
☐ Click "Connect Wallet"
☐ Should prompt network switch
☐ Approve switch
☐ Back to Hardhat network
☐ Status turns green
```

### Transaction Tests
```
☐ Create vault (requires NFT)
☐ Buy fractions
☑ Check MetaMask activity
☑ Verify on-chain state
```

---

## 🐛 Troubleshooting Flowchart

```
Issue: Can't Connect
    ↓
Is MetaMask installed?
├─ NO → Install from metamask.io
└─ YES → Continue
    ↓
Is MetaMask unlocked?
├─ NO → Unlock MetaMask
└─ YES → Continue
    ↓
Does popup appear?
├─ NO → Check popup blocker / Click MetaMask icon
└─ YES → Continue
    ↓
Approved connection?
├─ NO → Click "Connect Wallet" again and approve
└─ YES → Should be connected!
    ↓
Still not working?
→ Check browser console (F12)
→ Verify Hardhat node running
→ Refresh page
```

---

## 📊 Network Configuration

### Hardhat Local Network
```
Network Name: Local Hardhat
RPC URL: http://localhost:8545
Chain ID: 31337
Currency: ETH
Block Explorer: (none)
```

### How to Add

**Option 1: Automatic** (Recommended)
- Click "Connect Wallet"
- App will prompt to add network
- Approve in MetaMask

**Option 2: Manual**
- MetaMask → Settings → Networks → Add Network
- Enter details above
- Save

---

## 💡 Pro Tips

1. **Multiple Accounts**: Import several test accounts to simulate different users
   ```
   Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
   Account #1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8
   (Use different private keys from Hardhat output)
   ```

2. **Quick Reset**: If something breaks
   ```bash
   # Clear Next.js cache
   rm -rf frontend/.next
   
   # Restart everything
   npx hardhat clean
   npx hardhat compile
   npx hardhat node  # Terminal 1
   npm run deploy    # Terminal 2
   npm run dev       # Terminal 3
   ```

3. **Debug Transactions**: Always check browser console
   - Transaction hashes
   - Error messages
   - Contract call results

4. **Save Addresses**: After deployment, save contract addresses somewhere safe
   ```
   VaultFactory: 0x5FbDB2315678afecb367f032d93F642f64180aa3
   Marketplace: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
   ```

---

## 🎓 Learning Path

1. **Start Here**: METAMASK_QUICK_START.md ← You are here
2. **Setup**: METAMASK_SETUP_GUIDE.md ← Detailed steps
3. **Examples**: frontend/components/MetaMaskExample.js ← Code samples
4. **Deep Dive**: METAMASK_INTEGRATION.md ← Complete guide

---

## ✅ Success Criteria

You know it's working when you see:

```
┌─────────────────────────────────────────┐
│                                         │
│  Fractional NFT Ownership DApp          │
│                                         │
│  ● 0xf39...2266  [Disconnect]           │
│                                         │
│  Available Vaults                       │
│  [Vault Card 1] [Vault Card 2] ...      │
│                                         │
└─────────────────────────────────────────┘
```

Green dot ✅ + Your address ✅ + UI responsive ✅ = **Success!**

---

## 📞 Getting Help

1. **Check Console**: Press F12 → Console tab
2. **Read Docs**: METAMASK_SETUP_GUIDE.md
3. **Review Examples**: MetaMaskExample.js
4. **Verify Config**: Check .env.local matches deployed addresses

---

**Ready? Let's build! 🚀**

Start with: `npx hardhat node`
