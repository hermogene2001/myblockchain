# 🦊 MetaMask Integration - Complete Guide

This project now includes comprehensive MetaMask integration for interacting with your Fractional NFT DApp.

## ✨ What's Included

### Enhanced Components
- **WalletConnect.js** - Advanced wallet connection with auto-network switching
- **useWallet.js** - React hook for wallet state management
- **contract.js** - Utility functions for contract interactions
- **MetaMaskExample.js** - Example implementations and best practices

### Features
✅ Automatic network detection and switching  
✅ Account change listeners  
✅ Connection status indicators  
✅ Error handling with user-friendly messages  
✅ Support for multiple test accounts  
✅ ETH balance display  
✅ Transaction pending states  
✅ MetaMask installation prompts  

## 🚀 Quick Start

### Option 1: Automated Setup (Recommended)

```bash
npm run setup-metamask
```

This script will:
1. Compile contracts (if needed)
2. Copy ABIs to frontend
3. Create environment configuration
4. Provide next steps

### Option 2: Manual Setup

#### Step 1: Install MetaMask
Download from [https://metamask.io/download/](https://metamask.io/download/)

#### Step 2: Start Local Hardhat Network
```bash
npx hardhat node
```

Keep this terminal open!

#### Step 3: Deploy Contracts
In a new terminal:
```bash
npm run deploy
```

Note the deployed contract addresses.

#### Step 4: Copy ABIs
```bash
npm run copy-abis
```

#### Step 5: Configure Frontend
Create `frontend/.env.local`:
```env
NEXT_PUBLIC_VAULT_FACTORY_ADDRESS=0xYourDeployedAddress
NEXT_PUBLIC_MARKETPLACE_ADDRESS=0xYourDeployedAddress
NEXT_PUBLIC_RPC_URL=http://localhost:8545
NEXT_PUBLIC_CHAIN_ID=31337
```

#### Step 6: Import Test Account to MetaMask

From Hardhat node output, copy a private key:
```
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

In MetaMask:
1. Click account circle → Import account
2. Paste private key
3. You should see 10000 ETH

#### Step 7: Start Frontend
```bash
cd frontend
npm run dev
```

Visit http://localhost:3000

#### Step 8: Connect Wallet
Click "Connect Wallet" button and approve MetaMask connection.

## 📖 Usage Examples

### Basic Component Usage

```jsx
import { useWallet } from './hooks/useWallet';

function MyComponent() {
  const { account, connect, isConnected, error } = useWallet();

  return (
    <div>
      {!account ? (
        <button onClick={connect}>Connect Wallet</button>
      ) : (
        <p>Connected: {account}</p>
      )}
      {error && <p>Error: {error}</p>}
    </div>
  );
}
```

### Making Contract Calls

```jsx
import { useWallet } from './hooks/useWallet';
import { getVaultFactoryContract } from './utils/contract';

function CreateVaultButton() {
  const { provider, isConnected } = useWallet();

  const handleCreate = async () => {
    if (!isConnected) return alert('Connect wallet first!');
    
    const signer = await provider.getSigner();
    const factory = getVaultFactoryContract(signer);
    
    const tx = await factory.createVault(nftAddress, tokenId);
    await tx.wait(); // Wait for confirmation
    
    console.log('Vault created!');
  };

  return <button onClick={handleCreate}>Create Vault</button>;
}
```

### Sending ETH with Transaction

```jsx
import { parseEther } from './utils/contract';

const tx = await contract.buyFractions({
  value: parseEther('0.5') // Send 0.5 ETH
});
await tx.wait();
```

## 🔧 Available NPM Scripts

```bash
# Compile smart contracts
npm run compile

# Start local Hardhat node
npm run node

# Deploy contracts to localhost
npm run deploy

# Copy contract ABIs to frontend
npm run copy-abis

# Run complete setup
npm run setup-metamask
```

## 🎯 Key Files Modified/Created

### Frontend Components
- `frontend/components/WalletConnect.js` - Enhanced with network switching
- `frontend/hooks/useWallet.js` - Complete wallet state management
- `frontend/utils/contract.js` - Contract interaction utilities
- `frontend/components/MetaMaskExample.js` - Usage examples

### Configuration
- `frontend/.env.local` - Environment variables (create from .env.example)
- `hardhat.config.js` - Updated with proper network config

### Scripts
- `scripts/copy-abis.js` - Copies ABIs to frontend
- `scripts/setup-metamask.js` - Automated setup wizard

### Documentation
- `METAMASK_SETUP_GUIDE.md` - Detailed setup instructions
- `METAMASK_INTEGRATION.md` - This file

## 🔍 Testing the Integration

### Test Connection Flow
1. ✅ Click "Connect Wallet"
2. ✅ Approve in MetaMask
3. ✅ See address displayed
4. ✅ Green status indicator appears

### Test Network Switching
1. Switch to Ethereum Mainnet in MetaMask manually
2. Click "Connect Wallet"
3. Should prompt to switch to Hardhat network
4. Approve the switch

### Test Transactions
1. Create a vault (requires NFT approval first)
2. Buy fractions of a vault
3. Check transaction in MetaMask activity
4. Verify on-chain state changes

### Test Account Changes
1. Open MetaMask
2. Switch to a different account
3. DApp should detect and update address

## 🐛 Troubleshooting

### "MetaMask not installed"
- Ensure MetaMask extension is installed and enabled
- Try refreshing the page
- Check browser extensions are not blocked

### "Wrong Network" warning
- Click network name in MetaMask
- Select "Local Hardhat"
- Or let the app auto-switch when connecting

### "User rejected request"
- You declined in MetaMask
- Try clicking "Connect Wallet" again
- Make sure MetaMask is unlocked

### No ETH showing in MetaMask
- Import a test account from Hardhat node output
- Private keys are shown when you start `npx hardhat node`
- Example: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`

### Transaction fails
- Check you have enough ETH (test ETH is fine)
- Verify contract addresses in .env.local
- Check browser console for errors
- Ensure contracts are deployed

### Can't connect to localhost:8545
- Make sure `npx hardhat node` is running
- Check port 8545 isn't blocked
- Try accessing http://localhost:8545 in browser

## 🛡️ Security Notes

⚠️ **IMPORTANT**: 
- Never use Hardhat test private keys on mainnet
- These keys are public and anyone can access funds
- Only use for local development/testing
- Keep test wallets separate from real funds

## 📚 Additional Resources

### Documentation
- [MetaMask Developer Docs](https://docs.metamask.io/)
- [Ethers.js v6 Documentation](https://docs.ethers.org/v6/)
- [Hardhat Documentation](https://hardhat.org/docs)

### Example Component
See `frontend/components/MetaMaskExample.js` for complete working examples.

### Detailed Setup Guide
See `METAMASK_SETUP_GUIDE.md` for step-by-step instructions.

## 💡 Tips

1. **Use multiple test accounts** - Import several Hardhat accounts to simulate different users
2. **Watch console logs** - Browser console shows detailed error messages
3. **Test network switching** - Verify auto-switch works before deploying
4. **Save deployed addresses** - Keep track of contract addresses after deployment
5. **Clear cache if needed** - Sometimes need to clear Next.js cache: `rm -rf frontend/.next`

## 🎉 Success Checklist

After setup, verify:
- [ ] MetaMask extension installed
- [ ] Hardhat node running on localhost:8545
- [ ] Test account imported with ETH balance
- [ ] Contracts deployed and addresses in .env.local
- [ ] ABIs copied to frontend/contracts/
- [ ] Frontend running on localhost:3000
- [ ] Can connect wallet successfully
- [ ] Network switches automatically
- [ ] Can make transactions

## 🤝 Need Help?

1. Check `METAMASK_SETUP_GUIDE.md` for detailed instructions
2. Review `frontend/components/MetaMaskExample.js` for code examples
3. Check browser console for error messages
4. Verify all environment variables are set correctly

---

**Happy Coding! 🚀**
