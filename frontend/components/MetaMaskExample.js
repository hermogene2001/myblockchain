/**
 * Example: How to use MetaMask in your components
 * 
 * This file demonstrates best practices for integrating MetaMask
 * into your React components using the provided hooks and utilities.
 */

import { useWallet } from '../hooks/useWallet';
import { 
  getVaultFactoryContract, 
  getFractionalVaultContract,
  parseEther,
  formatAddress 
} from '../utils/contract';

// ============================================
// EXAMPLE 1: Basic Wallet Connection Component
// ============================================

export function ExampleBasicWallet() {
  const { account, connect, disconnect, isConnected, error } = useWallet();

  return (
    <div>
      {!account ? (
        <button onClick={connect}>Connect Wallet</button>
      ) : (
        <div>
          <p>Connected: {formatAddress(account)}</p>
          <button onClick={disconnect}>Disconnect</button>
        </div>
      )}
      {error && <p>Error: {error}</p>}
    </div>
  );
}

// ============================================
// EXAMPLE 2: Create Vault with MetaMask
// ============================================

export function ExampleCreateVault() {
  const { account, provider, isConnected } = useWallet();
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateVault = async (nftAddress, tokenId) => {
    if (!isConnected) {
      alert('Please connect wallet first');
      return;
    }

    try {
      setIsCreating(true);

      // Get signer from provider
      const signer = await provider.getSigner();
      
      // Get contract instance
      const vaultFactory = getVaultFactoryContract(signer);
      
      // Call contract method
      const tx = await vaultFactory.createVault(nftAddress, tokenId);
      
      // Wait for transaction
      await tx.wait();
      
      console.log('Vault created successfully!');
    } catch (error) {
      console.error('Failed to create vault:', error);
      alert('Transaction failed: ' + error.message);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div>
      <button 
        onClick={() => handleCreateVault('0xNFTAddress', '1')}
        disabled={!isConnected || isCreating}
      >
        {isCreating ? 'Creating...' : 'Create Vault'}
      </button>
    </div>
  );
}

// ============================================
// EXAMPLE 3: Buy Fractions with MetaMask
// ============================================

export function ExampleBuyFractions() {
  const { account, provider, isConnected } = useWallet();
  const [isBuying, setIsBuying] = useState(false);

  const handleBuyFractions = async (vaultAddress, amount, priceInEth) => {
    if (!isConnected) {
      alert('Please connect wallet first');
      return;
    }

    try {
      setIsBuying(true);

      const signer = await provider.getSigner();
      const vault = getFractionalVaultContract(vaultAddress, signer);
      
      // Convert ETH to Wei and send with transaction
      const tx = await vault.buyFractions(vaultAddress, {
        value: parseEther(priceInEth)
      });
      
      await tx.wait();
      
      console.log('Fractions purchased!');
    } catch (error) {
      console.error('Purchase failed:', error);
      alert('Transaction failed: ' + error.message);
    } finally {
      setIsBuying(false);
    }
  };

  return (
    <div>
      <button 
        onClick={() => handleBuyFractions('0xVaultAddress', 100, '0.5')}
        disabled={!isConnected || isBuying}
      >
        {isBuying ? 'Buying...' : 'Buy 100 Fractions (0.5 ETH)'}
      </button>
    </div>
  );
}

// ============================================
// EXAMPLE 4: Display Balance
// ============================================

export function ExampleDisplayBalance() {
  const { account, provider, getBalance } = useWallet();
  const [balance, setBalance] = useState(null);

  useEffect(() => {
    if (account && provider) {
      getBalance().then(setBalance);
    }
  }, [account, provider, getBalance]);

  return (
    <div>
      {account && (
        <div>
          <p>Address: {formatAddress(account)}</p>
          <p>Balance: {balance ? `${balance} ETH` : 'Loading...'}</p>
        </div>
      )}
    </div>
  );
}

// ============================================
// EXAMPLE 5: Full Integration Example
// ============================================

export function ExampleFullIntegration() {
  const { 
    account, 
    provider, 
    chainId, 
    connect, 
    disconnect,
    isConnected,
    error,
    isConnecting
  } = useWallet();

  const handleQuickAction = async () => {
    if (!isConnected) return;

    try {
      const signer = await provider.getSigner();
      const vaultFactory = getVaultFactoryContract(signer);
      
      // Example: Get all vaults
      const vaults = await vaultFactory.getAllVaults();
      console.log('All vaults:', vaults);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h3>Wallet Status</h3>
      
      {!account ? (
        <button 
          onClick={connect} 
          disabled={isConnecting}
        >
          {isConnecting ? 'Connecting...' : 'Connect Wallet'}
        </button>
      ) : (
        <div>
          <p><strong>Address:</strong> {formatAddress(account)}</p>
          <p><strong>Chain ID:</strong> {chainId}</p>
          <p><strong>Status:</strong> {isConnected ? '✅ Connected' : '❌ Not connected to correct network'}</p>
          
          <div style={{ marginTop: '10px' }}>
            <button onClick={handleQuickAction}>Quick Action</button>
            <button onClick={disconnect} style={{ marginLeft: '10px' }}>Disconnect</button>
          </div>
        </div>
      )}
      
      {error && (
        <p style={{ color: 'red', marginTop: '10px' }}>
          <strong>Error:</strong> {error}
        </p>
      )}
    </div>
  );
}

// ============================================
// BEST PRACTICES
// ============================================

/*
1. Always check isConnected before making transactions
2. Use try-catch blocks for all blockchain interactions
3. Provide clear feedback to users during transactions
4. Handle errors gracefully with user-friendly messages
5. Show loading states during pending transactions
6. Listen to account/network changes (already handled in hook)
7. Never store private keys in frontend code
8. Validate addresses before sending transactions
9. Use formatAddress for displaying addresses (shorter, cleaner)
10. Always wait for transaction confirmation with tx.wait()
*/

// ============================================
// COMMON TRANSACTION PATTERNS
// ============================================

// Pattern 1: Read-only call (no gas needed)
async function readData() {
  const { provider } = useWallet();
  const contract = getVaultFactoryContract(provider); // Note: no signer needed
  const data = await contract.someViewFunction();
  return data;
}

// Pattern 2: State-changing transaction (requires gas)
async function writeData() {
  const { provider } = useWallet();
  const signer = await provider.getSigner();
  const contract = getVaultFactoryContract(signer); // Signer required
  const tx = await contract.someStateFunction(param1, param2);
  await tx.wait(); // Wait for confirmation
  return tx;
}

// Pattern 3: Send ETH with transaction
async function sendValue() {
  const { provider } = useWallet();
  const signer = await provider.getSigner();
  const contract = getFractionalVaultContract(vaultAddress, signer);
  
  const tx = await contract.buyFractions({
    value: parseEther('1.0') // Send 1 ETH
  });
  await tx.wait();
  return tx;
}
