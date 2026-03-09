import { ethers } from 'ethers';

// Contract addresses from environment variables
const VAULT_FACTORY_ADDRESS = process.env.NEXT_PUBLIC_VAULT_FACTORY_ADDRESS;
const MARKETPLACE_ADDRESS = process.env.NEXT_PUBLIC_MARKETPLACE_ADDRESS;

// Import ABIs - you'll need to copy these JSON files to frontend/contracts/
import VaultFactoryABI from '../contracts/VaultFactory.json';
import FractionalVaultABI from '../contracts/FractionalVault.json';
import FractionTokenABI from '../contracts/FractionToken.json';
import FractionalMarketplaceABI from '../contracts/FractionalMarketplace.json';

/**
 * Get VaultFactory contract instance
 */
export function getVaultFactoryContract(providerOrSigner) {
  if (!VAULT_FACTORY_ADDRESS) {
    throw new Error('NEXT_PUBLIC_VAULT_FACTORY_ADDRESS not configured');
  }
  return new ethers.Contract(VAULT_FACTORY_ADDRESS, VaultFactoryABI.abi || VaultFactoryABI, providerOrSigner);
}

/**
 * Get FractionalVault contract instance
 */
export function getFractionalVaultContract(vaultAddress, providerOrSigner) {
  if (!vaultAddress) {
    throw new Error('Vault address is required');
  }
  return new ethers.Contract(vaultAddress, FractionalVaultABI.abi || FractionalVaultABI, providerOrSigner);
}

/**
 * Get FractionToken contract instance
 */
export function getFractionTokenContract(tokenAddress, providerOrSigner) {
  if (!tokenAddress) {
    throw new Error('Token address is required');
  }
  return new ethers.Contract(tokenAddress, FractionTokenABI.abi || FractionTokenABI, providerOrSigner);
}

/**
 * Get MockERC721 contract (for testing)
 */
export function getMockERC721Contract(address, providerOrSigner) {
  const MockERC721ABI = require('../contracts/MockERC721.json');
  return new ethers.Contract(address, MockERC721ABI.abi || MockERC721ABI, providerOrSigner);
}

/**
 * Get any ERC721 contract with standard ABI
 */
export function getERC721Contract(address, providerOrSigner) {
  const ERC721_ABI = [
    "function approve(address to, uint256 tokenId) external",
    "function setApprovalForAll(address operator, bool approved) external",
    "function ownerOf(uint256 tokenId) view returns (address)",
    "function balanceOf(address owner) view returns (uint256)",
    "function tokenURI(uint256 tokenId) view returns (string)",
    "event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId)",
    "event ApprovalForAll(address indexed owner, address indexed operator, bool approved)",
    "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)"
  ];
  return new ethers.Contract(address, ERC721_ABI, providerOrSigner);
}

/**
 * Get FractionalMarketplace contract instance
 */
export function getFractionalMarketplaceContract(providerOrSigner) {
  if (!MARKETPLACE_ADDRESS) {
    throw new Error('NEXT_PUBLIC_MARKETPLACE_ADDRESS not configured');
  }
  return new ethers.Contract(MARKETPLACE_ADDRESS, FractionalMarketplaceABI.abi || FractionalMarketplaceABI, providerOrSigner);
}

/**
 * Helper function to get the appropriate contract based on type
 */
export function getContract(contractType, address, providerOrSigner) {
  switch (contractType) {
    case 'VaultFactory':
      return getVaultFactoryContract(providerOrSigner);
    case 'FractionalVault':
      return getFractionalVaultContract(address, providerOrSigner);
    case 'FractionToken':
      return getFractionTokenContract(address, providerOrSigner);
    case 'FractionalMarketplace':
      return getFractionalMarketplaceContract(providerOrSigner);
    default:
      throw new Error(`Unknown contract type: ${contractType}`);
  }
}

/**
 * Check if an address is a valid Ethereum address
 */
export function isValidAddress(address) {
  return ethers.isAddress(address);
}

/**
 * Format address for display
 */
export function formatAddress(address) {
  if (!address) return '';
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
}

/**
 * Parse Ether value to Wei
 */
export function parseEther(value) {
  return ethers.parseEther(value.toString());
}

/**
 * Format Wei to Ether
 */
export function formatEther(value) {
  return ethers.formatEther(value);
}