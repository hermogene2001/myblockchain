# System Architecture

## Overview

The Fractional NFT Ownership DApp consists of three main layers: Blockchain, Backend, and Frontend.

### Blockchain Layer
- **VaultFactory**: Deploys FractionalVault contracts.
- **FractionalVault**: Manages NFT locking and fraction token minting.
- **FractionToken**: ERC-20 token representing ownership shares.

### Backend Layer
- Node.js/Express API for marketplace operations.
- PostgreSQL database for storing vault and trade data.
- Event listener for blockchain events.

### Frontend Layer
- Next.js application with React components.
- Wallet integration via MetaMask.
- User interfaces for vault creation, trading, and portfolio management.

## Architecture Diagram

[Insert diagram here]

## Data Flow

1. User connects wallet and selects NFT to fractionalize.
2. Frontend calls backend API to initiate vault creation.
3. Backend interacts with VaultFactory contract.
4. Smart contract locks NFT and mints fraction tokens.
5. Event listener updates database.
6. Frontend displays updated vault information.