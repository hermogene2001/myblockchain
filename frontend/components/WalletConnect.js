import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

const REQUIRED_CHAIN_ID = process.env.NEXT_PUBLIC_CHAIN_ID || '31337';
const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL || 'http://localhost:8545';

export default function WalletConnect({ onAccountChange }) {
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [isMetaMaskAvailable, setIsMetaMaskAvailable] = useState(false);

  // Check if MetaMask is installed (client-side only)
  const checkMetaMask = () => {
    if (typeof window !== 'undefined') {
      return typeof window.ethereum !== 'undefined';
    }
    return false;
  };

  // Switch to the correct network
  const switchNetwork = async () => {
    if (!window.ethereum) return false;

    try {
      // Convert chain ID to hex if it's a number
      const hexChainId = REQUIRED_CHAIN_ID.startsWith('0x') 
        ? REQUIRED_CHAIN_ID 
        : `0x${parseInt(REQUIRED_CHAIN_ID).toString(16)}`;

      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: hexChainId }],
      });
      return true;
    } catch (switchError) {
      // This error code indicates that the chain has not been added to MetaMask
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: hexChainId,
                chainName: 'Local Hardhat',
                nativeCurrency: {
                  name: 'ETH',
                  symbol: 'ETH',
                  decimals: 18,
                },
                rpcUrls: [RPC_URL],
              },
            ],
          });
          return true;
        } catch (addError) {
          console.error('Failed to add network:', addError);
          setError('Failed to add network to MetaMask');
          return false;
        }
      } else {
        console.error('Failed to switch network:', switchError);
        setError('Failed to switch network in MetaMask');
        return false;
      }
    }
  };

  // Get current chain ID
  const getChainId = async (provider) => {
    try {
      const network = await provider.getNetwork();
      return network.chainId.toString();
    } catch (error) {
      console.error('Failed to get chain ID:', error);
      return null;
    }
  };

  // Connect to MetaMask
  const connectWallet = async () => {
    if (!checkMetaMask()) {
      setError('MetaMask not installed');
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      
      // Request account access
      await provider.send('eth_requestAccounts', []);
      
      // Check and switch network
      const currentChainId = await getChainId(provider);
      if (currentChainId !== REQUIRED_CHAIN_ID) {
        const switched = await switchNetwork();
        if (!switched) {
          throw new Error('Please switch to the correct network');
        }
      }

      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      
      setAccount(address);
      
      // Get updated chain ID after connection
      const finalChainId = await getChainId(provider);
      setChainId(finalChainId);
      
      if (onAccountChange) {
        onAccountChange(address, provider);
      }
    } catch (error) {
      console.error('Failed to connect wallet:', error);
      if (error.code === 4001) {
        setError('You rejected the connection request');
      } else if (error.message.includes('network')) {
        setError(error.message);
      } else {
        setError('Failed to connect. Please try again.');
      }
    } finally {
      setIsConnecting(false);
    }
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    setAccount(null);
    setChainId(null);
    setError(null);
    if (onAccountChange) {
      onAccountChange(null, null);
    }
  };

  // Listen for MetaMask events
  useEffect(() => {
    // Check MetaMask availability on mount
    setIsMetaMaskAvailable(checkMetaMask());

    if (!checkMetaMask()) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        // User disconnected
        disconnectWallet();
      } else if (accounts[0] !== account) {
        // Account changed
        setAccount(accounts[0]);
        if (onAccountChange) {
          onAccountChange(accounts[0], null);
        }
      }
    };

    const handleChainChanged = (newChainId) => {
      setChainId(newChainId);
      // Reload page on chain change as recommended by MetaMask
      if (newChainId !== REQUIRED_CHAIN_ID) {
        setError('Wrong network. Please switch to the correct network.');
      } else {
        setError(null);
      }
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    // Cleanup listeners
    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [account, onAccountChange]);

  // Check initial connection status
  useEffect(() => {
    if (checkMetaMask()) {
      window.ethereum.request({ method: 'eth_accounts' })
        .then((accounts) => {
          if (accounts.length > 0) {
            setAccount(accounts[0]);
            const provider = new ethers.BrowserProvider(window.ethereum);
            getChainId(provider).then(setChainId);
          }
        })
        .catch(console.error);
    }
  }, []);

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  const getStatusColor = () => {
    if (error) return '#ff6b6b';
    if (chainId && chainId !== REQUIRED_CHAIN_ID) return '#ffd93d';
    if (account) return '#6bcb77';
    return '#4ecdc4';
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
      {account ? (
        <>
          <div style={{ 
            padding: '0.5rem 1rem', 
            backgroundColor: 'rgba(255,255,255,0.2)', 
            borderRadius: '5px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <span style={{ 
              width: '10px', 
              height: '10px', 
              borderRadius: '50%', 
              backgroundColor: getStatusColor(),
              display: 'inline-block'
            }}></span>
            <span style={{ fontWeight: 'bold' }}>{formatAddress(account)}</span>
            {chainId && chainId !== REQUIRED_CHAIN_ID && (
              <>
                <span style={{ fontSize: '0.8rem', color: '#ffd93d' }}>Wrong Network</span>
                <button 
                  onClick={switchNetwork}
                  style={{ 
                    padding: '0.25rem 0.5rem',
                    fontSize: '0.75rem',
                    backgroundColor: '#ffd93d',
                    color: '#000',
                    border: 'none',
                    borderRadius: '3px',
                    cursor: 'pointer',
                    fontWeight: 'bold'
                  }}
                >
                  Switch Network
                </button>
              </>
            )}
          </div>
          <button 
            onClick={disconnectWallet}
            style={{ 
              padding: '0.5rem 1rem', 
              backgroundColor: 'rgba(255,255,255,0.2)', 
              color: 'white', 
              border: '1px solid white', 
              borderRadius: '5px', 
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.3)'}
            onMouseOut={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.2)'}
          >
            Disconnect
          </button>
        </>
      ) : (
        <button 
          onClick={connectWallet} 
          disabled={isConnecting || !isMetaMaskAvailable}
          style={{ 
            padding: '0.75rem 1.5rem', 
            backgroundColor: isConnecting || !isMetaMaskAvailable ? '#cccccc' : '#4ecdc4', 
            color: isConnecting || !isMetaMaskAvailable ? '#666666' : 'white', 
            border: 'none', 
            borderRadius: '5px', 
            cursor: isConnecting || !isMetaMaskAvailable ? 'not-allowed' : 'pointer', 
            fontWeight: 'bold', 
            fontSize: '1rem',
            transition: 'all 0.3s',
            opacity: isConnecting || !isMetaMaskAvailable ? 0.6 : 1
          }}
          onMouseOver={(e) => {
            if (!isConnecting && isMetaMaskAvailable) {
              e.target.style.backgroundColor = '#45b7aa';
            }
          }}
          onMouseOut={(e) => {
            if (!isConnecting && isMetaMaskAvailable) {
              e.target.style.backgroundColor = '#4ecdc4';
            }
          }}
        >
          {isConnecting ? 'Connecting...' : !isMetaMaskAvailable ? 'Install MetaMask' : 'Connect Wallet'}
        </button>
      )}
      
      {error && (
        <div style={{ 
          position: 'fixed', 
          top: '20px', 
          right: '20px', 
          backgroundColor: 'rgba(255,107,107,0.9)', 
          color: 'white', 
          padding: '1rem', 
          borderRadius: '5px',
          maxWidth: '300px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          zIndex: 1000
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{error}</span>
            <button 
              onClick={() => setError(null)}
              style={{ 
                background: 'none', 
                border: 'none', 
                color: 'white', 
                cursor: 'pointer',
                fontSize: '1.2rem',
                marginLeft: '0.5rem'
              }}
            >
              ×
            </button>
          </div>
        </div>
      )}
      
      {!isMetaMaskAvailable && (
        <div style={{ 
          position: 'fixed', 
          bottom: '20px', 
          right: '20px', 
          backgroundColor: 'rgba(0,0,0,0.8)', 
          color: 'white', 
          padding: '1rem', 
          borderRadius: '5px',
          maxWidth: '300px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
          zIndex: 1000
        }}>
          <h4 style={{ marginBottom: '0.5rem', fontSize: '1rem' }}>MetaMask Required</h4>
          <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>
            You need MetaMask to interact with this DApp. Install it now!
          </p>
          <a 
            href="https://metamask.io/download/" 
            target="_blank" 
            rel="noopener noreferrer"
            style={{ 
              color: '#4ecdc4', 
              textDecoration: 'none', 
              fontWeight: 'bold',
              fontSize: '0.9rem'
            }}
          >
            Download MetaMask →
          </a>
        </div>
      )}
    </div>
  );
}