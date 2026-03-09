# Fractional NFT Ownership DApp

This is a decentralized application (DApp) for fractional ownership of NFTs using blockchain technology.

## Architecture

- **Blockchain**: Ethereum with Solidity smart contracts
  - VaultFactory: Creates FractionalVaults
  - FractionalVault: Holds NFT and mints fraction tokens
  - FractionToken: ERC20 token representing fractions

- **Backend**: Node.js + Express + PostgreSQL
  - API for managing vaults and user data

- **Frontend**: Next.js + React + Tailwind CSS
  - User interface for interacting with the DApp

## Setup

1. Install dependencies:
   - Root: `npm install`
   - Backend: `cd backend && npm install`
   - Frontend: `cd frontend && npm install`

2. Compile contracts: `npx hardhat compile`

3. Deploy contracts: `npx hardhat run scripts/deploy.js --network localhost`

4. Start backend: `cd backend && npm start`

5. Start frontend: `cd frontend && npm run dev`

## Usage

- Connect MetaMask wallet
- Create a fractional vault for an NFT
- Buy/sell fraction tokens
- Redeem NFT when all fractions are collected

## Next Steps

- Implement full frontend components
- Add database integration
- Deploy to testnet
- Add more features like auctions