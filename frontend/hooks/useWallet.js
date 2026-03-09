import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';

const REQUIRED_CHAIN_ID = process.env.NEXT_PUBLIC_CHAIN_ID || '31337';
const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL || 'http://localhost:8545';

export function useWallet() {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);

  // Check if MetaMask is installed
  const checkMetaMask = useCallback(() => {
    if (typeof window !== 'undefined') {
      return typeof window.ethereum !== 'undefined';
    }
    return false;
  }, []);

  // Get chain ID
  const getChainId = async (web3Provider) => {
    try {
      const network = await web3Provider.getNetwork();
      return network.chainId.toString();
    } catch (error) {
      console.error('Failed to get chain ID:', error);
      return null;
    }
  };

  // Switch network
  const switchNetwork = async () => {
    if (!window.ethereum) return false;

    try {
      const hexChainId = REQUIRED_CHAIN_ID.startsWith('0x') 
        ? REQUIRED_CHAIN_ID 
        : `0x${parseInt(REQUIRED_CHAIN_ID).toString(16)}`;

      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: hexChainId }],
      });
      return true;
    } catch (switchError) {
      if (switchError.code === 4902) {
        try {
          const hexChainId = REQUIRED_CHAIN_ID.startsWith('0x') 
            ? REQUIRED_CHAIN_ID 
            : `0x${parseInt(REQUIRED_CHAIN_ID).toString(16)}`;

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

  // Initialize provider and check existing connection
  useEffect(() => {
    if (!checkMetaMask()) {
      setError('MetaMask not installed');
      return;
    }

    const web3Provider = new ethers.BrowserProvider(window.ethereum);
    setProvider(web3Provider);

    // Check if already connected
    window.ethereum.request({ method: 'eth_accounts' })
      .then((accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          getChainId(web3Provider).then(setChainId);
        }
      })
      .catch(console.error);
  }, [checkMetaMask]);

  // Connect wallet
  const connect = async () => {
    if (!checkMetaMask()) {
      setError('MetaMask not installed. Please install it.');
      return null;
    }

    setIsConnecting(true);
    setError(null);

    try {
      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      
      // Request account access
      await web3Provider.send('eth_requestAccounts', []);
      
      // Check network
      const currentChainId = await getChainId(web3Provider);
      if (currentChainId !== REQUIRED_CHAIN_ID) {
        const switched = await switchNetwork();
        if (!switched) {
          throw new Error('Please switch to the correct network');
        }
      }

      const signer = await web3Provider.getSigner();
      const address = await signer.getAddress();
      const finalChainId = await getChainId(web3Provider);
      
      setAccount(address);
      setProvider(web3Provider);
      setChainId(finalChainId);
      
      return { address, provider: web3Provider };
    } catch (err) {
      console.error('Connection error:', err);
      if (err.code === 4001) {
        setError('You rejected the connection request');
      } else {
        setError(err.message || 'Failed to connect wallet');
      }
      return null;
    } finally {
      setIsConnecting(false);
    }
  };

  // Disconnect wallet
  const disconnect = () => {
    setAccount(null);
    setProvider(null);
    setChainId(null);
    setError(null);
  };

  // Listen for MetaMask events
  useEffect(() => {
    if (!checkMetaMask()) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        disconnect();
      } else if (accounts[0] !== account) {
        setAccount(accounts[0]);
      }
    };

    const handleChainChanged = (newChainId) => {
      setChainId(newChainId);
      if (newChainId !== REQUIRED_CHAIN_ID) {
        setError('Wrong network detected');
      } else {
        setError(null);
      }
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [account, checkMetaMask]);

  // Get signer
  const getSigner = async () => {
    if (!provider) return null;
    try {
      return await provider.getSigner();
    } catch (error) {
      console.error('Failed to get signer:', error);
      setError('Failed to get signer. Please reconnect.');
      return null;
    }
  };

  // Get balance
  const getBalance = async () => {
    if (!provider || !account) return null;
    try {
      const balance = await provider.getBalance(account);
      return ethers.formatEther(balance);
    } catch (error) {
      console.error('Failed to get balance:', error);
      return null;
    }
  };

  return { 
    account, 
    provider, 
    chainId,
    isConnecting,
    error,
    connect, 
    disconnect,
    getSigner,
    getBalance,
    isConnected: !!account && chainId === REQUIRED_CHAIN_ID,
    isMetaMaskInstalled: checkMetaMask()
  };
}