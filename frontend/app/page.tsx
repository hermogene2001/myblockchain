'use client';

import { useState, useEffect } from 'react';
import WalletConnect from '../components/WalletConnect';
import VaultCard from '../components/VaultCard';
import Portfolio from '../components/Portfolio';
import TransactionHistory from '../components/TransactionHistory';
import SplitNFTPanel from '../components/SplitNFTPanel';

export default function Home() {
  const [vaults, setVaults] = useState([]);
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);

  useEffect(() => {
    // Fetch vaults from backend
    fetch('/api/vaults')
      .then(res => res.json())
      .then(data => setVaults(data))
      .catch(err => console.error('Failed to fetch vaults:', err));
  }, []);

  const handleAccountChange = (newAccount) => {
    setAccount(newAccount);
  };

  const handleVaultCreated = (vaultInfo) => {
    console.log('New vault created:', vaultInfo);
    // Refresh vaults list
    fetch('/api/vaults')
      .then(res => res.json())
      .then(data => setVaults(data))
      .catch(err => console.error('Failed to fetch vaults:', err));
  };

  return (
    <div style={{ minHeight: '100vh', padding: '2rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
      <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '1rem', textAlign: 'center', textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>Fractional NFT Ownership DApp</h1>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
        <WalletConnect onAccountChange={handleAccountChange} />
      </div>

      {account && (
        <>
          <SplitNFTPanel onVaultCreated={handleVaultCreated} />
          <Portfolio account={account} />
          <TransactionHistory account={account} />
        </>
      )}

      <div style={{ marginTop: '3rem' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '1rem', textAlign: 'center' }}>Available Vaults</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem', maxWidth: '1200px', margin: '0 auto' }}>
          {vaults.length > 0 ? (
            vaults.map(vault => (
              <VaultCard 
                key={vault.id} 
                vault={vault} 
                onConnect={account}
              />
            ))
          ) : (
            <p style={{ textAlign: 'center', gridColumn: '1/-1', padding: '2rem' }}>
              No vaults available yet. Be the first to create one!
            </p>
          )}
        </div>
      </div>
      
      <div style={{ marginTop: '3rem', textAlign: 'center', padding: '2rem', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '10px', maxWidth: '800px', margin: '3rem auto' }}>
        <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>How It Works</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div style={{ padding: '1rem' }}>
            <h4 style={{ color: '#ffd700', marginBottom: '0.5rem' }}>1. Create Vault</h4>
            <p>Lock your NFT in a vault and create fraction tokens</p>
          </div>
          <div style={{ padding: '1rem' }}>
            <h4 style={{ color: '#ffd700', marginBottom: '0.5rem' }}>2. Trade Fractions</h4>
            <p>Buy and sell fractions of the NFT on the marketplace</p>
          </div>
          <div style={{ padding: '1rem' }}>
            <h4 style={{ color: '#ffd700', marginBottom: '0.5rem' }}>3. Redeem NFT</h4>
            <p>Collect all fractions to redeem the original NFT</p>
          </div>
        </div>
      </div>
    </div>
  );
}
