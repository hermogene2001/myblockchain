# 🔪 Split NFT Feature Guide

## Overview

The **Split NFT** feature allows you to fractionalize any ERC721 NFT by locking it in a secure vault and receiving fraction tokens that represent ownership shares. These fraction tokens can then be traded on the marketplace.

## How to Use

### Step 1: Connect Your Wallet

Click the "Connect Wallet" button at the top of the page and connect your MetaMask wallet to the Local Hardhat network.

### Step 2: Access the Split Panel

Once connected, you'll see the **"Split Your NFT into Fractions"** panel appear above your portfolio.

### Step 3: Enter NFT Details

Fill in the required information:

- **NFT Contract Address**: The address of the ERC721 contract (e.g., `0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0` for MockERC721)
- **Token ID**: The unique identifier of your NFT
- **Number of Fraction Tokens**: How many fractions to create (default: 1000)

### Step 4: Approve NFT Spending

Click **"Split NFT into Fractions"** and approve the first transaction to allow the vault to access your NFT.

### Step 5: Create Vault

Approve the second transaction to create the vault and lock your NFT. This costs **0.01 ETH** plus gas fees.

### Step 6: Fractionalize

The system will automatically fractionalize your NFT and mint fraction tokens. You'll receive all fraction tokens in your wallet.

### Step 7: Trade Fractions

Navigate to the newly created vault in the list below and use the Trade Panel to sell your fraction tokens!

## Costs

- **Vault Creation Fee**: 0.01 ETH (goes to platform treasury)
- **Gas Fees**: ~0.001-0.003 ETH (varies based on network conditions)
- **Total Estimated Cost**: ~0.011-0.013 ETH

## What Happens Behind the Scenes

1. **Approval**: You grant the VaultFactory contract permission to transfer your NFT
2. **Vault Creation**: A new FractionalVault is deployed with you as the owner
3. **NFT Locking**: Your NFT is transferred to the vault
4. **Token Minting**: FractionToken (ERC20) is created and minted to you
5. **Claim Fractions**: All fraction tokens are transferred to your wallet
6. **Ready to Trade**: You can now sell fractions on the marketplace

## Benefits

✅ **Liquidity**: Monetize high-value NFTs without selling entire ownership  
✅ **Accessibility**: Allow smaller investors to own NFT fractions  
✅ **Price Discovery**: Market determines value through fraction trading  
✅ **Retain Control**: Keep majority ownership if desired  

## Supported NFTs

This feature works with any standard ERC721 NFT:

- ✅ MockERC721 (test NFTs on Local Hardhat)
- ✅ Any ERC721-compliant contract
- ✅ Must implement `approve()` or `setApprovalForAll()`
- ✅ Must be owned by your wallet address

## Troubleshooting

### "Insufficient funds for gas fees"
Make sure you have enough ETH in your wallet. On Local Hardhat, Account #0 has 10,000 ETH.

### "Transaction rejected"
You cancelled the transaction in MetaMask. Try again and confirm when prompted.

### "NFT not found" or "Not the owner"
Ensure you're entering the correct contract address and token ID, and that you actually own the NFT.

### "Approval failed"
Some NFT contracts may require `setApprovalForAll` instead of `approve`. The system will try both methods.

## Example Usage

### Test with MockERC721:

1. **Contract**: `0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0`
2. **Token ID**: Any unused ID (try 1, 2, 3, etc.)
3. **Fractions**: 1000
4. Click "Split NFT into Fractions"
5. Confirm all transactions in MetaMask
6. Done! You now own 1000 fraction tokens

## Advanced Features

### Custom Fraction Amounts

You can create any number of fractions from 1 to 1,000,000 depending on your needs:

- **Small collections**: 100-500 fractions
- **Standard NFTs**: 1,000-10,000 fractions
- **High-value art**: 100,000+ fractions

### Ownership Distribution

After fractionalizing, you can:
- Sell all fractions (100% distribution)
- Keep majority ownership (sell 20-30%)
- Hold for future value appreciation

## Security Notes

🔒 **Smart Contract Audits**: Contracts use OpenZeppelin standards  
🔒 **Immutable Vaults**: Once created, vaults cannot be modified  
🔒 **Owner Rights**: As vault owner, you control fractionalization and redemption  
🔒 **Transparent**: All transactions visible on blockchain explorer  

## Next Steps

After splitting your NFT:
1. List fractions for sale on the marketplace
2. Share your vault with potential investors
3. Monitor trading activity in your Portfolio
4. Redeem NFT when you buy back all fractions

---

**Need Help?** Check the main README.md or reach out to support.
