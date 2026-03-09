# API Documentation

## Base URL
`http://localhost:3001/api`

## Endpoints

### GET /vaults
Retrieve all fractional NFT vaults.

**Response:**
```json
[
  {
    "id": 1,
    "nftContract": "0x...",
    "tokenId": 123,
    "fractionToken": "0x...",
    "totalSupply": 10000,
    "creator": "0x..."
  }
]
```

### GET /vaults/:id
Retrieve a specific vault by ID.

### POST /vaults
Create a new vault.

**Request Body:**
```json
{
  "nftContract": "0x...",
  "tokenId": 123,
  "totalSupply": 10000
}
```

### GET /listings
Retrieve all fraction listings.

### POST /listings
Create a new listing.

**Request Body:**
```json
{
  "vaultId": 1,
  "seller": "0x...",
  "amount": 100,
  "price": 0.01
}
```

### GET /trades
Retrieve trade history.