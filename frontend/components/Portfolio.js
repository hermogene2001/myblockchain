'use client';
import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import TradePanel from './TradePanel';

export default function Portfolio({ account }) {
  const [expandedVault, setExpandedVault] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [userHoldings, setUserHoldings] = useState([]);
  const [fetchingBalances, setFetchingBalances] = useState(true);

  // Fetch REAL balances from blockchain via backend
  useEffect(() => {
    if (!account) {
      setUserHoldings([]);
      return;
    }

    const fetchBalances = async () => {
      try {
        setFetchingBalances(true);
        
        // Fetch REAL fraction token balances from blockchain
        const response = await fetch(`/api/balances/${account}`);
        
        if (!response.ok) {
          throw new Error(`Backend responded with status ${response.status}`);
        }
        
        const balances = await response.json();
        
        // Validate we got real data
        if (!Array.isArray(balances)) {
          throw new Error('Invalid balance data received');
        }
        
        // Transform to format used by UI (REAL blockchain data)
        const holdings = balances.map(balance => ({
          vaultId: balance.vaultId,
          nftContract: balance.nftContract,
          tokenId: balance.tokenId,
          fractionBalance: balance.balance,  // REAL balance from blockchain
          totalSupply: balance.totalSupply,  // REAL total supply
          percentage: balance.percentage,    // REAL percentage calculation
          estimatedValue: `${(parseFloat(balance.balance) * 0.01).toFixed(4)} ETH`,
          tokenAddress: balance.tokenAddress,
          vaultAddress: balance.vaultAddress,
          isFractionalized: balance.isFractionalized
        }));
        
        console.log('✅ Loaded REAL portfolio:', holdings.length, 'holdings');
        setUserHoldings(holdings);
        
      } catch (error) {
        console.error('❌ Error fetching REAL balances:', error);
        setMessage('Error loading balances: ' + error.message);
        setUserHoldings([]);
      } finally {
        setFetchingBalances(false);
      }
    };

    fetchBalances();
    
    // Refresh every 10 seconds
    const interval = setInterval(fetchBalances, 10000);
    
    // Listen for balance refresh events (e.g., after purchase/redeem)
    const handleRefresh = () => {
      console.log('🔄 Balance refresh triggered!');
      fetchBalances();
    };
    
    window.addEventListener('balanceRefresh', handleRefresh);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('balanceRefresh', handleRefresh);
    };
  }, [account]);

  const handleSell = (vaultId) => {
    if (!account) {
      setMessage('Please connect wallet first');
      return;
    }
    setExpandedVault(vaultId === expandedVault ? null : vaultId);
    setMessage('');
  };

  const handleRedeem = async (vaultId) => {
    if (!account) {
      setMessage('Please connect wallet first');
      return;
    }
    
    try {
      setLoading(true);
      setMessage(`Initiating redemption for Vault ${vaultId}...`);
      
      // Get provider and signer
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      // Find the vault details
      const vault = userHoldings.find(h => h.vaultId === vaultId);
      if (!vault || !vault.vaultAddress) {
        throw new Error('Vault not found');
      }
      
      // Get vault contract
      const FractionalVaultABI = [{"inputs":[{"internalType":"uint256","name":"amount","type":"uint256"}],"name":"initiateRedeem","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[],"name":"fractionToken","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"}];
      const vaultContract = new ethers.Contract(vault.vaultAddress, FractionalVaultABI, signer);
      
      // Get user's fraction token balance
      const ERC20_ABI = [{"constant":true,"inputs":[{"name":"_owner","type":"address"}],"name":"balanceOf","outputs":[{"name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"}];
      const tokenContract = new ethers.Contract(vault.tokenAddress, ERC20_ABI, signer);
      const balance = await tokenContract.balanceOf(account);
      
      if (balance === 0n) {
        throw new Error('You have no fractions to redeem');
      }
      
      // Initiate redeem with full balance
      const tx = await vaultContract.initiateRedeem(balance);
      setMessage('📝 Transaction submitted! Waiting for confirmation...');
      
      await tx.wait();
      
      setMessage('✅ NFT redeemed successfully! The NFT has been transferred to you.');
      
      // Trigger refresh of balances
      setTimeout(() => {
        window.dispatchEvent(new Event('balanceRefresh'));
      }, 1000);
      
    } catch (error) {
      console.error('Redeem error:', error);
      if (error.code === 4001) {
        setMessage('❌ Transaction rejected by user');
      } else if (error.message.includes('Not enough tokens')) {
        setMessage('❌ You need all fractions to redeem the NFT');
      } else {
        setMessage('❌ Error: ' + (error.reason || error.message));
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleDetails = (vaultId) => {
    setExpandedVault(vaultId === expandedVault ? null : vaultId);
  };

  return (
    <div style={{ marginTop: '3rem', padding: '2rem', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '10px', backdropFilter: 'blur(10px)' }}>
      <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem', color: '#ffd700' }}>My Portfolio</h2>
      
      {fetchingBalances && (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#aaa' }}>
          Loading your balances from blockchain...
        </div>
      )}
      
      {!fetchingBalances && message && (
        <div style={{ 
          padding: '1rem', 
          marginBottom: '1.5rem', 
          backgroundColor: message.includes('Error') ? 'rgba(255,0,0,0.2)' : 'rgba(0,255,0,0.2)',
          borderRadius: '5px',
          textAlign: 'center',
          fontWeight: 'bold'
        }}>
          {message}
        </div>
      )}
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
        {userHoldings.map((holding, idx) => (
          <div key={idx} style={{ 
            backgroundColor: 'rgba(255,255,255,0.05)', 
            padding: '1.5rem', 
            borderRadius: '8px', 
            border: '1px solid rgba(255,255,255,0.2)',
            transition: 'transform 0.2s',
            transform: expandedVault === holding.vaultId ? 'scale(1.02)' : 'scale(1)'
          }}>
            <p style={{ marginBottom: '0.5rem', fontSize: '1.1rem' }}>
              <strong style={{ color: '#ffd700' }}>Vault #{holding.vaultId}</strong>
            </p>
            <p style={{ marginBottom: '0.5rem', fontSize: '0.9rem', color: '#aaa' }}>
              NFT: {holding.nftContract}
            </p>
            <p style={{ marginBottom: '0.5rem' }}>
              <strong>Your Balance:</strong> <span style={{ color: '#4ecdc4', fontWeight: 'bold' }}>{holding.fractionBalance} / {holding.totalSupply}</span>
            </p>
            <p style={{ marginBottom: '0.5rem' }}>
              <strong>Ownership:</strong> <span style={{ color: '#4ecdc4', fontWeight: 'bold' }}>{holding.percentage}%</span>
            </p>
            <p style={{ marginBottom: '1rem' }}>
              <strong>Est. Value:</strong> <span style={{ color: '#ffd700', fontWeight: 'bold' }}>{holding.estimatedValue}</span>
            </p>
            
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
              <button 
                onClick={() => toggleDetails(holding.vaultId)}
                style={{ 
                  padding: '0.5rem 1rem', 
                  backgroundColor: '#4ecdc4', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: '5px', 
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  flex: '1 1 auto',
                  minWidth: '80px'
                }}
              >
                {expandedVault === holding.vaultId ? 'Hide' : 'Details'}
              </button>
              
              <button 
                onClick={() => handleSell(holding.vaultId)}
                disabled={loading}
                style={{ 
                  padding: '0.5rem 1rem', 
                  backgroundColor: loading ? 'gray' : '#ff6b6b', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: '5px', 
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                  opacity: loading ? 0.5 : 1,
                  flex: '1 1 auto',
                  minWidth: '80px'
                }}
              >
                Sell
              </button>
              
              <button 
                onClick={() => handleRedeem(holding.vaultId)}
                disabled={loading}
                style={{ 
                  padding: '0.5rem 1rem', 
                  backgroundColor: loading ? 'gray' : '#95e1d3', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: '5px', 
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                  flex: '1 1 auto',
                  minWidth: '80px'
                }}
              >
                {loading ? '...' : 'Redeem'}
              </button>
            </div>
            
            {expandedVault === holding.vaultId && (
              <div style={{ 
                marginTop: '1rem', 
                paddingTop: '1rem', 
                borderTop: '1px solid rgba(255,255,255,0.2)'
              }}>
                <TradePanel 
                  vault={{ 
                    id: holding.vaultId,
                    nftContract: holding.nftContract,
                    tokenId: holding.tokenId
                  }} 
                  onConnect={account}
                />
              </div>
            )}
          </div>
        ))}
      </div>
      
      {userHoldings.length === 0 && !fetchingBalances && (
        <p style={{ textAlign: 'center', color: '#aaa', padding: '2rem' }}>
          No fractions owned yet. Browse vaults below and purchase fractions to get started!
          <br />
          <small>Demo data will load automatically if backend is unavailable</small>
        </p>
      )}
    </div>
  );
}
