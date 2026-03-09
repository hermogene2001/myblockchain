'use client';
import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

export function useBalance(account) {
  const [balances, setBalances] = useState({
    eth: '0.0',
    fractions: [],
    loading: true,
    error: null
  });

  useEffect(() => {
    if (!account) {
      setBalances(prev => ({ ...prev, loading: false }));
      return;
    }

    const fetchBalances = async () => {
      try {
        setBalances(prev => ({ ...prev, loading: true }));

        // Get ETH balance from blockchain
        const provider = new ethers.BrowserProvider(window.ethereum);
        const ethBalance = await provider.getBalance(account);
        const ethFormatted = ethers.formatEther(ethBalance);

        // TODO: Get fraction token balances from backend API
        // For now, fetch from backend (will be implemented)
        let fractionBalances = [];
        
        try {
          const response = await fetch('/api/balances/' + account);
          if (response.ok) {
            fractionBalances = await response.json();
          }
        } catch (err) {
          console.log('Backend not available, using blockchain only');
        }

        setBalances({
          eth: ethFormatted,
          fractions: fractionBalances,
          loading: false,
          error: null
        });

      } catch (error) {
        console.error('Error fetching balances:', error);
        setBalances(prev => ({
          ...prev,
          loading: false,
          error: error.message
        }));
      }
    };

    fetchBalances();

    // Refresh balance every 10 seconds
    const interval = setInterval(fetchBalances, 10000);

    return () => clearInterval(interval);
  }, [account]);

  return balances;
}
