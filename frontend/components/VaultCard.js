'use client';
import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import TradePanel from './TradePanel';
import { getFractionalVaultContract } from '../utils/contract';

export default function VaultCard({ vault, onConnect }) {
  const [showDetails, setShowDetails] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleViewDetails = () => {
    setShowDetails(!showDetails);
  };

  const handleFractionalize = async () => {
    if (!onConnect) {
      setMessage('Please connect wallet first');
      return;
    }

    if (!vault.vaultAddress) {
      setMessage('Vault not created yet');
      return;
    }
    
    try {
      setLoading(true);
      setMessage('Please sign the transaction to fractionalize your NFT...');
      
      // Get provider and signer from MetaMask
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      // Get vault contract instance
      const vaultContract = getFractionalVaultContract(vault.vaultAddress, signer);
      
      // Call fractionalize function on smart contract
      const tx = await vaultContract.fractionalize();
      setMessage('Transaction submitted! Waiting for confirmation...');
      
      // Wait for transaction to be mined
      await tx.wait();
      
      setMessage('✅ NFT fractionalized successfully! You received fraction tokens.');
      
      // Trigger refresh of vault data
      setTimeout(() => {
        window.dispatchEvent(new Event('balanceRefresh'));
      }, 1000);
      
    } catch (error) {
      console.error('Fractionalize error:', error);
      if (error.code === 4001) {
        setMessage('❌ Transaction rejected by user');
      } else {
        setMessage('❌ Error: ' + (error.reason || error.message));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRedeem = async () => {
    if (!onConnect) {
      setMessage('Please connect wallet first');
      return;
    }
    
    if (!vault.vaultAddress) {
      setMessage('Vault not available');
      return;
    }
    
    try {
      setLoading(true);
      setMessage(`Initiating redemption for Vault ${vault.id}...`);
      
      // Get provider and signer
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      // Get vault contract
      const vaultContract = getFractionalVaultContract(vault.vaultAddress, signer);
      
      // Get user's balance
      const fractionTokenAddress = await vaultContract.fractionToken();
      const ERC20_ABI = [{"constant":true,"inputs":[{"name":"_owner","type":"address"}],"name":"balanceOf","outputs":[{"name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"}];
      const tokenContract = new ethers.Contract(fractionTokenAddress, ERC20_ABI, signer);
      const balance = await tokenContract.balanceOf(onConnect);
      
      // Initiate redeem with full balance
      const tx = await vaultContract.initiateRedeem(balance);
      setMessage('Redeem transaction submitted! Waiting for confirmation...');
      
      // Wait for transaction receipt
      const receipt = await tx.wait();
      
      // Check if RedeemCompleted event was emitted
      const redeemEvent = receipt.logs.find(log => {
        try {
          const parsed = vaultContract.interface.parseLog(log);
          return parsed && parsed.name === 'RedeemCompleted';
        } catch {
          return false;
        }
      });
      
      if (redeemEvent) {
        setMessage('✅ NFT redeemed successfully! The NFT has been transferred to you.');
      } else {
        setMessage('✅ Fractions burned. Collect all fractions to redeem the NFT.');
      }
      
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

  const handleSell = () => {
    if (!onConnect) {
      setMessage('Please connect wallet first');
      return;
    }
    setShowDetails(true);
    setMessage('Use the trade panel below to sell your fractions');
  };

  return (
    <div style={{ 
      border: '2px solid rgba(255,255,255,0.2)', 
      borderRadius: '10px', 
      padding: '1.5rem', 
      margin: '0.5rem', 
      backgroundColor: 'rgba(255,255,255,0.1)', 
      backdropFilter: 'blur(10px)', 
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
    }}>
      <h3 style={{ color: '#ffd700', marginBottom: '0.5rem' }}>Vault ID: {vault.id}</h3>
      <p style={{ marginBottom: '0.5rem' }}>NFT Contract: {vault.nftContract}</p>
      <p style={{ marginBottom: '0.5rem' }}>Token ID: {vault.tokenId}</p>
      <p style={{ marginBottom: '1rem' }}>Total Supply: {vault.totalSupply}</p>
      
      {message && (
        <div style={{ 
          padding: '0.5rem', 
          marginBottom: '1rem', 
          backgroundColor: message.includes('Error') ? 'rgba(255,0,0,0.2)' : 'rgba(0,255,0,0.2)',
          borderRadius: '5px',
          textAlign: 'center'
        }}>
          {message}
        </div>
      )}
      
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button 
          onClick={handleViewDetails}
          style={{ 
            padding: '0.75rem 1.5rem', 
            backgroundColor: '#4ecdc4', 
            color: 'white', 
            border: 'none', 
            borderRadius: '5px', 
            cursor: loading ? 'not-allowed' : 'pointer', 
            fontWeight: 'bold',
            opacity: loading ? 0.5 : 1
          }}
          disabled={loading}
        >
          {showDetails ? 'Hide Details' : 'View Details'}
        </button>
        
        <button 
          onClick={handleSell}
          style={{ 
            padding: '0.75rem 1.5rem', 
            backgroundColor: '#ff6b6b', 
            color: 'white', 
            border: 'none', 
            borderRadius: '5px', 
            cursor: loading ? 'not-allowed' : 'pointer', 
            fontWeight: 'bold'
          }}
          disabled={loading}
        >
          Sell
        </button>
        
        {!vault.isFractionalized ? (
          <button 
            onClick={handleFractionalize}
            style={{ 
              padding: '0.75rem 1.5rem', 
              backgroundColor: loading ? 'gray' : '#ffd700', 
              color: loading ? '#999' : 'black', 
              border: 'none', 
              borderRadius: '5px', 
              cursor: loading ? 'not-allowed' : 'pointer', 
              fontWeight: 'bold',
              width: '100%'
            }}
            disabled={loading}
          >
            {loading ? 'Processing...' : 'Fractionalize NFT'}
          </button>
        ) : (
          <>
            <button 
              onClick={handleSell}
              style={{ 
                padding: '0.75rem 1.5rem', 
                backgroundColor: loading ? 'gray' : '#ff6b6b', 
                color: 'white', 
                border: 'none', 
                borderRadius: '5px', 
                cursor: loading ? 'not-allowed' : 'pointer', 
                fontWeight: 'bold',
                flex: '1'
              }}
              disabled={loading}
            >
              Sell Fractions
            </button>
            
            <button 
              onClick={handleRedeem}
              style={{ 
                padding: '0.75rem 1.5rem', 
                backgroundColor: loading ? 'gray' : '#95e1d3', 
                color: 'white', 
                border: 'none', 
                borderRadius: '5px', 
                cursor: loading ? 'not-allowed' : 'pointer', 
                fontWeight: 'bold',
                flex: '1'
              }}
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Redeem NFT'}
            </button>
          </>
        )}
      </div>
      
      {showDetails && (
        <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.2)' }}>
          <TradePanel vault={vault} onConnect={onConnect} />
        </div>
      )}
    </div>
  );
}