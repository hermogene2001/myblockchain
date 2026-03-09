# ✅ MetaMask Integration Checklist

Use this checklist to ensure your MetaMask integration is complete and working.

---

## 📋 Pre-Setup Checklist

### Requirements
- [ ] Node.js installed (v16+)
- [ ] npm or yarn available
- [ ] Browser with extension support (Chrome, Firefox, Brave, Edge)
- [ ] MetaMask extension downloaded from [metamask.io](https://metamask.io/download/)

### Project Setup
- [ ] Hardhat project initialized
- [ ] Contracts compiled successfully
- [ ] Test suite passes (if applicable)

---

## 🔧 Installation Checklist

### Step 1: MetaMask Extension
- [ ] MetaMask extension installed in browser
- [ ] Wallet created or imported
- [ ] Seed phrase backed up securely (NEVER share this!)

### Step 2: Local Blockchain
- [ ] Hardhat node starts successfully: `npx hardhat node`
- [ ] Node running on http://localhost:8545
- [ ] Can see 20 test accounts with 10000 ETH each
- [ ] Terminal window kept open

### Step 3: Contract Deployment
- [ ] Contracts deployed to localhost: `npm run deploy`
- [ ] VaultFactory address noted
- [ ] Marketplace address noted
- [ ] Deployment terminal kept open

### Step 4: Frontend Configuration
- [ ] ABIs copied: `node scripts/copy-abis.js`
- [ ] `frontend/contracts/` directory created
- [ ] ABI files present (VaultFactory.json, etc.)
- [ ] `frontend/.env.local` created
- [ ] Contract addresses updated in .env.local
- [ ] Chain ID set to 31337
- [ ] RPC URL set to http://localhost:8545

### Step 5: Test Account Import
- [ ] Opened MetaMask
- [ ] Clicked account circle → Import Account
- [ ] Pasted private key from Hardhat output
- [ ] Successfully imported
- [ ] Can see 10000 ETH balance
- [ ] Account name shows as "Account 1" or similar

---

## 🧪 Testing Checklist

### Basic Connection Tests
- [ ] Frontend server running: `cd frontend && npm run dev`
- [ ] Can access http://localhost:3000
- [ ] "Connect Wallet" button visible
- [ ] Clicking button opens MetaMask popup
- [ ] Can approve connection request
- [ ] Address displays after connection (e.g., 0xf39...2266)
- [ ] Green status indicator appears
- [ ] No error messages shown

### Network Detection Tests
- [ ] Manually switch MetaMask to Ethereum Mainnet
- [ ] Click "Connect Wallet" again
- [ ] MetaMask prompts to switch network
- [ ] Approve network switch
- [ ] Returns to Hardhat network automatically
- [ ] Status indicator turns green
- [ ] Address still displayed correctly

### Account Management Tests
- [ ] Click "Disconnect" button
- [ ] Returns to "Connect Wallet" state
- [ ] Can reconnect without issues
- [ ] Switch to different test account in MetaMask
- [ ] DApp detects account change
- [ ] New address displays automatically

### Error Handling Tests
- [ ] Reject connection request in MetaMask
- [ ] See appropriate error message
- [ ] Try connecting with wrong network
- [ ] Get prompted to switch networks
- [ ] Disconnect internet while trying to connect
- [ ] See timeout or connection error

### Transaction Tests (If contracts deployed)
- [ ] Can call read-only contract functions
- [ ] Can send transactions (requires gas)
- [ ] MetaMask popup shows transaction details
- [ ] Can adjust gas settings
- [ ] Transaction submits successfully
- [ ] Can see pending status
- [ ] Transaction confirms
- [ ] UI updates after confirmation
- [ ] Can view transaction in MetaMask activity

---

## 🎯 Feature Verification

### WalletConnect Component
- [ ] Button text changes based on state
- [ ] Shows "Connecting..." during connection
- [ ] Displays truncated address when connected
- [ ] Green dot indicates successful connection
- [ ] Yellow dot indicates wrong network
- [ ] Red notification shows errors
- [ ] Can disconnect wallet
- [ ] MetaMask not installed message appears if needed
- [ ] Download link provided for MetaMask

### useWallet Hook
- [ ] `account` returns current address
- [ ] `provider` returns ethers provider
- [ ] `connect()` initiates connection
- [ ] `disconnect()` clears state
- [ ] `isConnected` true when on correct network
- [ ] `error` contains error message if failed
- [ ] `isConnecting` true during connection attempt
- [ ] `chainId` reflects current network
- [ ] `getBalance()` returns ETH balance
- [ ] `getSigner()` returns signer instance

### Contract Utilities
- [ ] `getVaultFactoryContract()` works
- [ ] `getFractionalVaultContract()` works
- [ ] `getFractionTokenContract()` works
- [ ] `getFractionalMarketplaceContract()` works
- [ ] `parseEther()` converts correctly
- [ ] `formatEther()` converts correctly
- [ ] `formatAddress()` truncates properly
- [ ] `isValidAddress()` validates addresses

---

## 🔒 Security Checklist

### Best Practices
- [ ] Never committed real private keys to git
- [ ] Test accounts separate from any real funds
- [ ] .env.local added to .gitignore
- [ ] Using Hardhat's default mnemonic only for testing
- [ ] Understand that test keys are public/insecure
- [ ] Not using mainnet/testnet private keys locally

### Code Review
- [ ] No hardcoded private keys in frontend code
- [ ] Environment variables used for addresses
- [ ] Proper error handling implemented
- [ ] User feedback provided for all actions
- [ ] Loading states prevent double-submission

---

## 📁 File Verification

### Modified Files
- [ ] `frontend/components/WalletConnect.js` - Enhanced version
- [ ] `frontend/hooks/useWallet.js` - Complete hook
- [ ] `frontend/utils/contract.js` - All utilities
- [ ] `hardhat.config.js` - Network config

### Created Files
- [ ] `scripts/copy-abis.js` - ABI copier
- [ ] `scripts/setup-metamask.js` - Setup wizard
- [ ] `frontend/.env.local` - Configuration
- [ ] `METAMASK_SETUP_GUIDE.md` - Documentation
- [ ] `METAMASK_INTEGRATION.md` - Guide
- [ ] `METAMASK_QUICK_START.md` - Quick reference
- [ ] `METAMASK_VISUAL_GUIDE.md` - Visual guide
- [ ] `METAMASK_CHECKLIST.md` - This file

### Generated Files (After Setup)
- [ ] `frontend/contracts/VaultFactory.json`
- [ ] `frontend/contracts/FractionalVault.json`
- [ ] `frontend/contracts/FractionToken.json`
- [ ] `frontend/contracts/FractionalMarketplace.json`

---

## 🚀 Final Verification

### Development Environment
```bash
# Check these commands work:
npx hardhat compile          # ✓ Compiles
npx hardhat node             # ✓ Starts node
npm run deploy               # ✓ Deploys contracts
node scripts/copy-abis.js    # ✓ Copies ABIs
cd frontend; npm run dev     # ✓ Starts frontend
```

### Browser Experience
1. Open http://localhost:3000
2. See "Connect Wallet" button
3. Click button
4. MetaMask popup appears
5. Approve connection
6. See connected address
7. Green status indicator
8. Can interact with DApp

### MetaMask Experience
1. Notification pops up
2. Can see request details
3. Can approve/reject
4. Network switches work
5. Account switches work
6. Activity tab shows transactions

---

## 🎉 Success Criteria

### Minimum Viable Integration
- [ ] Can connect wallet
- [ ] Address displays
- [ ] Network auto-switches
- [ ] No console errors
- [ ] Can disconnect

### Full Integration
- [ ] All above ✓
- [ ] Error handling works
- [ ] Loading states present
- [ ] Account changes detected
- [ ] Network changes handled
- [ ] Transactions work
- [ ] Balance displays
- [ ] All contract interactions functional

### Production Ready (For Mainnet)
- [ ] All above ✓
- [ ] Tested on testnet first
- [ ] Error messages user-friendly
- [ ] Loading states clear
- [ ] Mobile responsive
- [ ] Accessibility considered
- [ ] Security audit completed
- [ ] Gas optimization done

---

## 🐛 Common Issues Resolution

### Issue: npm not found in PowerShell
- [ ] Use WSL terminal instead
- [ ] Or use Ubuntu terminal directly
- [ ] Verify Node.js installation

### Issue: MetaMask popup blocked
- [ ] Allow popups for localhost
- [ ] Click MetaMask icon manually
- [ ] Check browser settings

### Issue: Wrong network persists
- [ ] Manually switch in MetaMask
- [ ] Clear MetaMask cache
- [ ] Reconnect wallet

### Issue: No ETH showing
- [ ] Import test account with private key
- [ ] Verify on correct network
- [ ] Check Hardhat node output

### Issue: Transactions fail
- [ ] Check gas available
- [ ] Verify contract addresses
- [ ] Ensure contracts deployed
- [ ] Check console for errors

---

## 📊 Progress Tracker

Copy this section to track your progress:

```
Date: ___________

Setup Phase:
☐ MetaMask installed
☐ Hardhat node running
☐ Contracts deployed
☐ ABIs copied
☐ .env.local configured
☐ Test account imported

Testing Phase:
☐ Connect/disconnect works
☐ Network switching works
☐ Account changes detected
☐ Error handling works
☐ Transactions work (if deployed)

Verification Phase:
☐ All files present
☐ No console errors
☐ UI responsive
☐ Documentation reviewed
☐ Security checklist passed

Status: ☐ Ready to Develop
```

---

## 🎓 Next Steps After Checklist

Once all items checked:

1. **Start Building Features**
   - Implement vault creation
   - Add fraction minting
   - Build marketplace UI
   - Add trading functionality

2. **Enhance UX**
   - Add transaction notifications
   - Implement toast messages
   - Add loading animations
   - Improve error messages

3. **Test Thoroughly**
   - Test on different browsers
   - Test mobile responsiveness
   - Test with multiple accounts
   - Simulate network issues

4. **Deploy to Testnet**
   - Configure for Goerli/Sepolia
   - Get test ETH from faucet
   - Test all features
   - Gather feedback

---

## 📞 Resources

- **Setup Guide**: METAMASK_SETUP_GUIDE.md
- **Integration Guide**: METAMASK_INTEGRATION.md
- **Quick Start**: METAMASK_QUICK_START.md
- **Visual Guide**: METAMASK_VISUAL_GUIDE.md
- **Examples**: frontend/components/MetaMaskExample.js

---

**All checked? You're ready to go! 🚀**
