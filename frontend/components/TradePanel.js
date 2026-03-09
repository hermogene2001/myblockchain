'use client';
import { useState } from 'react';
import { ethers } from 'ethers';
import { getFractionalMarketplaceContract, getFractionTokenContract } from '../utils/contract';

export default function TradePanel({ vault, onConnect }) {
  const [amount, setAmount] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [mode, setMode] = useState('buy'); // 'buy' or 'sell'

  const handleSell = async () => {
    if (!onConnect) {
      setMessage('Please connect wallet first');
      return;
    }

    if (!vault.fractionToken || !vault.vaultAddress) {
      setMessage('Vault not fractionalized yet');
      return;
    }

    try {
      setLoading(true);
      setMessage('Creating marketplace listing...');
      
      // Get provider and signer
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      // Get marketplace contract
      const marketplace = getFractionalMarketplaceContract(signer);
      
      // Create listing on marketplace
      const tx = await marketplace.createListing(
        vault.vaultAddress,
        vault.fractionToken,
        BigInt(Math.floor(parseFloat(amount))),
        ethers.parseEther(price.toString())
      );
      
      setMessage('Transaction submitted! Waiting for confirmation...');
      await tx.wait();
      
      setMessage('✅ Listing created successfully! Your fractions are now listed for sale.');
      setAmount('');
      setPrice('');
      
      // Refresh balances
      setTimeout(() => {
        window.dispatchEvent(new Event('balanceRefresh'));
      }, 1000);
      
    } catch (error) {
      console.error('Sell error:', error);
      if (error.code === 4001) {
        setMessage('❌ Transaction rejected by user');
      } else {
        setMessage('❌ Error: ' + (error.reason || error.message));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBuy = async () => {
    if (!onConnect) {
      setMessage('Please connect wallet first');
      return;
    }

    if (!vault.listingId) {
      setMessage('No active listing for this vault');
      return;
    }

    try {
      setLoading(true);
      setMessage('Processing purchase...');
      
      // Get provider and signer
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      // Get marketplace contract
      const marketplace = getFractionalMarketplaceContract(signer);
      
      // Get listing details to calculate cost
      const listing = await marketplace.listings(vault.listingId);
      const totalCost = BigInt(Math.floor(parseFloat(amount))) * listing.pricePerToken;
      
      // Buy fractions with ETH payment
      const tx = await marketplace.buyFractions(
        BigInt(vault.listingId),
        BigInt(Math.floor(parseFloat(amount))),
        { value: totalCost }
      );
      
      setMessage('Transaction submitted! Waiting for confirmation...');
      await tx.wait();
      
      setMessage('✅ Purchase successful! Fractions transferred to your wallet.');
      
      // Refresh balances
      setTimeout(() => {
        window.dispatchEvent(new Event('balanceRefresh'));
      }, 1000);
      
      setAmount('');
      
    } catch (error) {
      console.error('Buy error:', error);
      if (error.code === 4001) {
        setMessage('❌ Transaction rejected by user');
      } else {
        setMessage('❌ Error: ' + (error.reason || error.message));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    if (!amount || !price) {
      setMessage('Please enter both amount and price');
      return;
    }
    
    if (mode === 'sell') {
      handleSell();
    } else {
      handleBuy();
    }
  };

  return (
    <div style={{ padding: '1rem', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '5px' }}>
      <h4 style={{ marginBottom: '1rem', color: '#ffd700' }}>Trade Fractions</h4>
      
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <button
          onClick={() => setMode('buy')}
          style={{
            flex: 1,
            padding: '0.5rem',
            backgroundColor: mode === 'buy' ? '#4ecdc4' : 'rgba(255,255,255,0.1)',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontWeight: 'bold',
            color: 'white'
          }}
        >
          Buy
        </button>
        <button
          onClick={() => setMode('sell')}
          style={{
            flex: 1,
            padding: '0.5rem',
            backgroundColor: mode === 'sell' ? '#ff6b6b' : 'rgba(255,255,255,0.1)',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontWeight: 'bold',
            color: 'white'
          }}
        >
          Sell
        </button>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <input
          type="number"
          placeholder="Amount of fractions"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          min="1"
          style={{
            padding: '0.75rem',
            borderRadius: '5px',
            border: '1px solid rgba(255,255,255,0.2)',
            backgroundColor: 'rgba(255,255,255,0.1)',
            color: 'white',
            fontSize: '1rem'
          }}
        />
        
        <input
          type="number"
          placeholder="Price per fraction (ETH)"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          step="0.001"
          min="0.001"
          style={{
            padding: '0.75rem',
            borderRadius: '5px',
            border: '1px solid rgba(255,255,255,0.2)',
            backgroundColor: 'rgba(255,255,255,0.1)',
            color: 'white',
            fontSize: '1rem'
          }}
        />
        
        {amount && price && (
          <div style={{ 
            padding: '0.5rem', 
            backgroundColor: 'rgba(255,255,255,0.1)', 
            borderRadius: '5px',
            textAlign: 'center',
            fontSize: '0.9rem'
          }}>
            Total: {(parseFloat(amount) * parseFloat(price)).toFixed(4)} ETH
          </div>
        )}
        
        {message && (
          <div style={{ 
            padding: '0.5rem', 
            backgroundColor: message.includes('Error') ? 'rgba(255,0,0,0.2)' : 'rgba(0,255,0,0.2)',
            borderRadius: '5px',
            textAlign: 'center',
            fontSize: '0.9rem'
          }}>
            {message}
          </div>
        )}
        
        <button
          onClick={handleSubmit}
          disabled={loading || !amount || !price}
          style={{
            padding: '0.75rem',
            backgroundColor: loading || !amount || !price ? 'gray' : (mode === 'buy' ? '#4ecdc4' : '#ff6b6b'),
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: loading || !amount || !price ? 'not-allowed' : 'pointer',
            fontWeight: 'bold',
            fontSize: '1rem',
            marginTop: '0.5rem'
          }}
        >
          {loading ? 'Processing...' : (mode === 'buy' ? 'Buy Fractions' : 'Sell Fractions')}
        </button>
      </div>
    </div>
  );
}