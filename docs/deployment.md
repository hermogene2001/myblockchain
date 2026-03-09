# Deployment Guide

## Prerequisites
- Node.js 16+
- npm or yarn
- Hardhat
- PostgreSQL
- MetaMask wallet

## Smart Contracts Deployment

1. Install dependencies:
   ```bash
   cd contracts
   npm install
   ```

2. Compile contracts:
   ```bash
   npx hardhat compile
   ```

3. Deploy to testnet:
   ```bash
   npx hardhat run scripts/deploy.js --network goerli
   ```

4. Verify contracts on Etherscan:
   ```bash
   npx hardhat run scripts/verify.js --network goerli
   ```

## Backend Setup

1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Set up PostgreSQL database and update `.env` file.

3. Run migrations:
   ```bash
   npx sequelize-cli db:migrate
   ```

4. Start server:
   ```bash
   npm start
   ```

## Frontend Setup

1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```

2. Update environment variables in `.env.local`.

3. Start development server:
   ```bash
   npm run dev
   ```

## Production Deployment

- Deploy smart contracts to mainnet.
- Host backend on a server (e.g., Heroku, AWS).
- Deploy frontend to Vercel or Netlify.
- Update contract addresses in environment variables.