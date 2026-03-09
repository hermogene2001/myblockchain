# MetaMask Setup Guide for Fractional NFT DApp

This guide will help you configure MetaMask to work with your local development environment.

## Prerequisites

- MetaMask browser extension installed (Chrome, Firefox, Brave, or Edge)
- Node.js and npm installed
- Hardhat development environment set up

## Step 1: Install MetaMask

If you haven't installed MetaMask yet:

1. Go to [https://metamask.io/download/](https://metamask.io/download/)
2. Download the extension for your browser
3. Follow the installation instructions
4. Create a new wallet or import an existing one
5. **Important**: Save your seed phrase in a secure location. Never share it with anyone!

## Step 2: Start Local Hardhat Network

Before connecting MetaMask, start your local blockchain:

```bash
npx hardhat node
```

This will start a local Ethereum network on `http://localhost:8545` with Chain ID `31337`.

You'll see 20 test accounts with 10000 ETH each. Keep this terminal window open.

## Step 3: Add Hardhat Network to MetaMask

### Option A: Automatic Network Addition (Recommended)

The DApp will automatically prompt you to add the Hardhat network when you click "Connect Wallet". Simply approve the request in MetaMask.

### Option B: Manual Network Configuration

If you prefer to add the network manually:

1. Open MetaMask
2. Click on the network dropdown at the top (usually shows "Ethereum Mainnet")
3. Click "Add network"
4. Fill in the following details:
   - **Network Name**: Local Hardhat
   - **RPC URL**: `http://localhost:8545`
   - **Chain ID**: `31337`
   - **Currency Symbol**: ETH
   - **Block Explorer URL**: (leave empty)
5. Click "Save"

## Step 4: Import Test Accounts

Hardhat provides test accounts with fake ETH for testing. To use them:

1. In your Hardhat node terminal, you'll see output like:
   ```
   Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
   Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
   ```

2. In MetaMask:
   - Click on the account circle at the top
   - Click "Import account"
   - Enter the private key (e.g., `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`)
   - Click "Import"

3. You should now see 10000 ETH in your MetaMask balance

**⚠️ WARNING**: Never use these private keys on mainnet or any real network. They are public and only for local testing!

## Step 5: Configure Environment Variables

Create a `.env.local` file in the `frontend` directory:

```bash
cd frontend
cp .env.example .env.local
```

Edit `frontend/.env.local`:

```env
# First, deploy your contracts (see Deployment section below)
NEXT_PUBLIC_VAULT_FACTORY_ADDRESS=0xYourVaultFactoryAddress
NEXT_PUBLIC_MARKETPLACE_ADDRESS=0xYourMarketplaceAddress
NEXT_PUBLIC_RPC_URL=http://localhost:8545
NEXT_PUBLIC_CHAIN_ID=31337
NEXT_PUBLIC_APP_NAME=Fractional NFT
```

## Step 6: Deploy Contracts

In a new terminal (keep Hardhat node running), deploy your contracts:

```bash
npx hardhat run scripts/deploy.js --network localhost
```

This will output contract addresses. Update your `frontend/.env.local` with these addresses.

Example output:
```
VaultFactory deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
Marketplace deployed to: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
```

## Step 7: Copy Contract ABIs

Run the ABI copy script:

```bash
node scripts/copy-abis.js
```

This copies the contract ABIs to the frontend so it can interact with the contracts.

## Step 8: Connect Your Wallet

1. Start the frontend development server:
   ```bash
   cd frontend
   npm run dev
   ```

2. Open your browser to `http://localhost:3000`

3. Click "Connect Wallet" button

4. MetaMask will pop up asking you to:
   - Connect your account (approve if prompted)
   - Switch to the Hardhat network (if not already on it)

5. Once connected, you'll see your address displayed with a green status indicator

## Common Issues and Solutions

### Issue: "MetaMask not installed"

**Solution**: Make sure MetaMask extension is installed and not disabled in your browser.

### Issue: "Failed to connect. Please try again."

**Solution**: 
1. Make sure Hardhat node is running (`npx hardhat node`)
2. Check that MetaMask is unlocked
3. Try refreshing the page

### Issue: "Wrong Network" warning

**Solution**: Click on the network name in MetaMask and switch to "Local Hardhat"

### Issue: "User rejected the request"

**Solution**: You declined the connection in MetaMask. Click "Connect Wallet" again and approve the request.

### Issue: Cannot see test ETH balance

**Solution**: Import a test account using one of the private keys from Hardhat node output (see Step 4).

### Issue: RPC Error connecting to localhost:8545

**Solution**: 
1. Verify Hardhat node is running
2. Check that port 8545 is not blocked by firewall
3. Try accessing `http://localhost:8545` directly in your browser

### Issue: MetaMask popup doesn't appear

**Solution**: 
1. Check if popup blocker is enabled
2. Try clicking the MetaMask extension icon manually
3. Refresh the page and try again

## Testing the Integration

Once connected, you should be able to:

1. ✅ See your wallet address displayed
2. ✅ See your ETH balance
3. ✅ Interact with vault cards
4. ✅ Buy/sell fractions (requires deployed contracts)
5. ✅ View transaction history

## Security Best Practices

1. **Never share your seed phrase** - Not even with developers
2. **Use separate wallets** - Keep test wallets separate from real funds
3. **Verify network** - Always check you're on the correct network before transactions
4. **Review transactions** - Always read what you're signing in MetaMask
5. **Use hardware wallet** - For mainnet, consider using Ledger or Trezor

## Advanced: Using Multiple Accounts

You can import multiple test accounts into MetaMask to simulate different users:

1. Import Account #0 (primary tester)
2. Import Account #1 (secondary user)
3. Switch between accounts in MetaMask to test interactions

This is useful for testing:
- Creating vaults with one account
- Buying fractions with another account
- Marketplace interactions between users

## Next Steps

After setting up MetaMask:

1. Create a vault by depositing an NFT
2. Mint fraction tokens
3. List fractions on the marketplace
4. Trade fractions with other accounts
5. Test the complete fractionalization flow

## Troubleshooting

If you encounter issues not listed here:

1. Check browser console for errors (F12 → Console tab)
2. Verify all environment variables are set correctly
3. Ensure contracts are deployed and addresses are correct
4. Restart Hardhat node and development server
5. Clear browser cache and MetaMask state

## Additional Resources

- [MetaMask Documentation](https://docs.metamask.io/)
- [Ethers.js Documentation](https://docs.ethers.org/)
- [Hardhat Documentation](https://hardhat.org/docs)

---

**Need Help?** Check the project's main README.md or open an issue.
