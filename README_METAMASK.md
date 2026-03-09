# 🦊 MetaMask Integration - START HERE

Welcome! Your Fractional NFT DApp now has complete MetaMask integration. This is your starting point.

---

## ⚡ 3-Minute Quick Start

If you want to get running **right now**:

### Terminal 1: Start Blockchain
```bash
npx hardhat node
```

### Terminal 2: Deploy Contracts
```bash
npx hardhat run scripts/deploy.js --network localhost
```
**Save the addresses it outputs!**

### Terminal 3: Configure & Start Frontend
```bash
# Copy ABIs
node scripts/copy-abis.js

# Edit .env.local with deployed addresses
nano frontend/.env.local

# Start frontend
cd frontend
npm run dev
```

### Browser: Connect Wallet
1. Open http://localhost:3000
2. Click "Connect Wallet"
3. Approve in MetaMask
4. Done! 🎉

---

## 📚 Complete Documentation Path

Follow this order for best results:

### 1️⃣ First: Quick Overview (5 min)
👉 Read: [METAMASK_VISUAL_GUIDE.md](METAMASK_VISUAL_GUIDE.md)
- See what you're getting into
- Visual flowcharts and diagrams
- Understand the architecture

### 2️⃣ Setup: Step-by-Step Guide (20 min)
👉 Read: [METAMASK_SETUP_GUIDE.md](METAMASK_SETUP_GUIDE.md)
- Detailed installation steps
- Network configuration
- Account import
- Troubleshooting section

### 3️⃣ Development: Code Examples (15 min)
👉 Review: `frontend/components/MetaMaskExample.js`
- Working code samples
- Best practices
- Common patterns
- Transaction examples

### 4️⃣ Reference: Complete Guide (As needed)
👉 Read: [METAMASK_INTEGRATION.md](METAMASK_INTEGRATION.md)
- Feature documentation
- API reference
- Testing guide
- Security notes

### 5️⃣ Verification: Checklist (Use throughout)
👉 Use: [METAMASK_CHECKLIST.md](METAMASK_CHECKLIST.md)
- Track your progress
- Verify each step
- Ensure nothing missed

---

## 🎯 What's Been Added

### Enhanced Components ✨

#### WalletConnect Component
```jsx
// Before: Basic connection
<WalletConnect />

// After: Auto-switch, error handling, status indicators
<WalletConnect 
  onAccountChange={handleAccountChange}
/>
```

Features:
- ✅ Automatic network detection
- ✅ Auto-switch to Hardhat network
- ✅ Real-time account changes
- ✅ Error notifications
- ✅ Status indicators (green/yellow/red)
- ✅ Loading states
- ✅ MetaMask installation prompts

#### useWallet Hook
```jsx
const { 
  account,      // Current address
  provider,     // Ethers provider
  connect,      // Connect function
  disconnect,   // Disconnect function
  isConnected,  // Boolean: connected + correct network
  chainId,      // Current chain ID
  error,        // Error message if any
  isConnecting, // Loading state
  getBalance,   // Get ETH balance
  getSigner     // Get signer instance
} = useWallet();
```

#### Contract Utilities
```jsx
// All contracts ready to use
getVaultFactoryContract(signer)
getFractionalVaultContract(address, signer)
getFractionTokenContract(address, signer)
getFractionalMarketplaceContract(signer)

// Helpers
parseEther('1.5')      // Convert ETH to Wei
formatEther(weiValue)  // Convert Wei to ETH
formatAddress(addr)    // Truncate: 0x123...4567
isValidAddress(addr)   // Validate address
```

---

## 🗂️ File Organization

```
Your Project/
├── 📖 Documentation (READ THESE)
│   ├── README_METAMASK.md          ← You are here
│   ├── METAMASK_VISUAL_GUIDE.md    ← Visual overview
│   ├── METAMASK_SETUP_GUIDE.md     ← Setup steps
│   ├── METAMASK_INTEGRATION.md     ← Complete guide
│   ├── METAMASK_QUICK_START.md     ← Quick reference
│   └── METAMASK_CHECKLIST.md       ← Progress tracker
│
├── frontend/
│   ├── components/
│   │   ├── WalletConnect.js        ← Enhanced wallet button
│   │   └── MetaMaskExample.js      ← Usage examples
│   ├── hooks/
│   │   └── useWallet.js            ← Wallet state hook
│   ├── utils/
│   │   └── contract.js             ← Contract utilities
│   └── contracts/                  ← ABI files (auto-generated)
│
└── scripts/
    ├── copy-abis.js                ← Copies ABIs to frontend
    └── setup-metamask.js           ← Automated setup
```

---

## 🚀 Two Paths to Get Started

### Path A: Guided Setup (Recommended for beginners)

1. **Read Visual Guide** (5 min)
   - Understand what's happening
   - See the flow
   - Review diagrams

2. **Run Automated Setup**
   ```bash
   npm run setup-metamask
   ```
   (Or manually follow METAMASK_SETUP_GUIDE.md)

3. **Follow Setup Guide** step-by-step
   - Don't skip steps
   - Check off items in checklist
   - Test as you go

4. **Start Developing**
   - Use examples from MetaMaskExample.js
   - Build your features
   - Refer to integration guide

### Path B: Fast Track (For experienced devs)

1. **Quick Start Commands**
   ```bash
   # Terminal 1
   npx hardhat node
   
   # Terminal 2
   npx hardhat run scripts/deploy.js --network localhost
   
   # Terminal 3
   node scripts/copy-abis.js
   cd frontend && npm run dev
   ```

2. **Connect & Go**
   - Open localhost:3000
   - Click "Connect Wallet"
   - Approve in MetaMask
   - Start coding

3. **Reference Docs As Needed**
   - Check integration guide for specific features
   - Review examples for code patterns

---

## 💻 Basic Usage Example

### Simple Component
```jsx
import { useWallet } from './hooks/useWallet';

function MyComponent() {
  const { account, connect, isConnected } = useWallet();

  return (
    <div>
      {!account ? (
        <button onClick={connect}>
          Connect Wallet
        </button>
      ) : (
        <div>
          <p>Connected: {account}</p>
          <p>Status: {isConnected ? '✅' : '❌'}</p>
        </div>
      )}
    </div>
  );
}
```

### Making Transactions
```jsx
const handleCreateVault = async () => {
  // 1. Get signer
  const signer = await provider.getSigner();
  
  // 2. Get contract
  const factory = getVaultFactoryContract(signer);
  
  // 3. Send transaction
  const tx = await factory.createVault(nftAddress, tokenId);
  
  // 4. Wait for confirmation
  await tx.wait();
  
  console.log('Vault created!');
};
```

---

## 🎓 Learning Objectives

After completing the setup, you'll be able to:

✅ Connect MetaMask to your DApp  
✅ Handle network switching automatically  
✅ Make smart contract transactions  
✅ Display wallet balances  
✅ Handle errors gracefully  
✅ Support multiple test accounts  
✅ Implement best practices  

---

## 🔍 Choose Your Adventure

### I'm a beginner, I want to:
- [ ] Understand how everything works
  → Start with **METAMASK_VISUAL_GUIDE.md**
  
- [ ] Just get it working quickly
  → Follow **METAMASK_QUICK_START.md**
  
- [ ] Learn step-by-step
  → Read **METAMASK_SETUP_GUIDE.md**

### I'm experienced, I need to:
- [ ] See the code examples
  → Check **frontend/components/MetaMaskExample.js**
  
- [ ] Understand the architecture
  → Review **METAMASK_INTEGRATION.md**
  
- [ ] Get running fast
  → Run the 3-minute quick start above

---

## 🛠️ Available Commands

### If Using NPM Scripts
```bash
npm run compile         # Compile contracts
npm run node            # Start Hardhat node
npm run deploy          # Deploy contracts
npm run copy-abis       # Copy ABIs to frontend
npm run setup-metamask  # Complete setup wizard
```

### Direct Commands (Always Available)
```bash
npx hardhat compile
npx hardhat node
npx hardhat run scripts/deploy.js --network localhost
node scripts/copy-abis.js
```

---

## 🎯 Success Looks Like

When everything is working, you'll see:

```
┌─────────────────────────────────────┐
│  Fractional NFT Ownership DApp      │
│                                     │
│  ● 0xf39...2266  [Disconnect]      │  ← Green dot
│                                     │
│  Available Vaults                   │
│  ┌──────────┐ ┌──────────┐         │
│  │ Vault 1  │ │ Vault 2  │ ...     │
│  └──────────┘ └──────────┘         │
│                                     │
│  No errors, clean UI               │
└─────────────────────────────────────┘
```

---

## 🐛 Quick Troubleshooting

**Can't connect?**
- Check MetaMask is unlocked
- Verify Hardhat node running
- Refresh page and try again

**Wrong network warning?**
- Click network dropdown in MetaMask
- Select "Local Hardhat"
- Or let app auto-switch

**No ETH balance?**
- Import test account from Hardhat output
- Private key: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`

**Still stuck?**
- Check browser console (F12)
- Review troubleshooting in METAMASK_SETUP_GUIDE.md
- Verify all checklist items in METAMASK_CHECKLIST.md

---

## 📞 Documentation Map

| Document | Purpose | When to Read |
|----------|---------|--------------|
| **README_METAMASK.md** | Starting point | Right now ✓ |
| **METAMASK_VISUAL_GUIDE.md** | Visual overview | First, for big picture |
| **METAMASK_SETUP_GUIDE.md** | Step-by-step setup | During installation |
| **METAMASK_INTEGRATION.md** | Complete reference | When developing |
| **METAMASK_QUICK_START.md** | Quick commands | For fast track |
| **METAMASK_CHECKLIST.md** | Progress tracker | Throughout process |
| **MetaMaskExample.js** | Code examples | When coding |

---

## 🎉 Ready?

You have everything you need for complete MetaMask integration!

### Recommended Next Step:
**Open [METAMASK_VISUAL_GUIDE.md](METAMASK_VISUAL_GUIDE.md)** for a visual tour of what's been built.

Or jump straight to:
**[METAMASK_SETUP_GUIDE.md](METAMASK_SETUP_GUIDE.md)** for detailed setup instructions.

---

## 🚀 Quick Command Reference

```bash
# Full setup in one command (if npm available)
npm run setup-metamask

# Manual setup
npx hardhat node                    # Terminal 1
npx hardhat run scripts/deploy.js --network localhost  # Terminal 2
node scripts/copy-abis.js           # Terminal 3
cd frontend && npm run dev          # Terminal 3 continued
```

Then visit http://localhost:3000 and click "Connect Wallet"

---

**Let's build something amazing! 🦊✨**
