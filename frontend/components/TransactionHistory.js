'use client';
import { useState, useEffect } from 'react';

export default function TransactionHistory({ account }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'buy', 'sell', 'redeem'
  const [expandedTx, setExpandedTx] = useState(null);

  useEffect(() => {
    if (account) {
      fetchTransactions();
    }
  }, [account]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      
      // Fetch from backend API
      const response = await fetch(`/api/transactions/${account}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch transactions');
      }
      
      const data = await response.json();
      setTransactions(data);
      
      // TODO: If no transactions, you can show empty state or keep mock data for demo
      // For production, remove mock data completely
    } catch (error) {
      console.error('Error fetching transactions:', error);
      
      // Fallback to mock data for demonstration
      // Remove this in production
      const mockTransactions = [
        {
          id: 1,
          hash: '0x1a2b3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef1234567890',
          type: 'buy',
          vaultId: 1,
          amount: 100,
          price: 0.01,
          totalCost: 1.0,
          from: '0xSeller123...',
          to: account,
          timestamp: Date.now() - 3600000, // 1 hour ago
          status: 'confirmed',
          blockNumber: 12345
        },
        {
          id: 2,
          hash: '0x2b3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef1234567890ab',
          type: 'sell',
          vaultId: 2,
          amount: 50,
          price: 0.02,
          totalCost: 1.0,
          from: account,
          to: '0xBuyer456...',
          timestamp: Date.now() - 86400000, // 1 day ago
          status: 'confirmed',
          blockNumber: 12300
        },
        {
          id: 3,
          hash: '0x3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef1234567890abcd',
          type: 'create_vault',
          vaultId: 3,
          nftContract: '0xNFTContract...',
          tokenId: 42,
          totalSupply: 1000,
          from: account,
          to: '0x0000000000000000000000000000000000000000',
          timestamp: Date.now() - 172800000, // 2 days ago
          status: 'confirmed',
          blockNumber: 12200
        },
        {
          id: 4,
          hash: '0x4d5e6f7890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
          type: 'redeem',
          vaultId: 1,
          amount: 1000,
          nftReceived: true,
          from: account,
          to: '0x0000000000000000000000000000000000000000',
          timestamp: Date.now() - 259200000, // 3 days ago
          status: 'confirmed',
          blockNumber: 12100
        },
        {
          id: 5,
          hash: '0x5e6f7890abcdef1234567890abcdef1234567890abcdef1234567890abcdef12',
          type: 'buy',
          vaultId: 2,
          amount: 200,
          price: 0.015,
          totalCost: 3.0,
          from: '0xSeller789...',
          to: account,
          timestamp: Date.now() - 60000, // 1 minute ago
          status: 'pending',
          blockNumber: null
        }
      ];
      
      setTransactions(mockTransactions);
    } finally {
      setLoading(false);
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'buy': return '#4ecdc4';
      case 'sell': return '#ff6b6b';
      case 'redeem': return '#95e1d3';
      case 'create_vault': return '#ffd700';
      default: return '#aaa';
    }
  };

  const getStatusBadge = (status) => {
    return (
      <span style={{
        padding: '0.25rem 0.5rem',
        borderRadius: '3px',
        fontSize: '0.75rem',
        fontWeight: 'bold',
        backgroundColor: status === 'confirmed' ? 'rgba(0,255,0,0.2)' : 'rgba(255,165,0,0.2)',
        color: status === 'confirmed' ? '#00ff00' : '#ffa500'
      }}>
        {status.toUpperCase()}
      </span>
    );
  };

  const formatTimeAgo = (timestamp) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const filteredTransactions = filter === 'all' 
    ? transactions 
    : transactions.filter(tx => tx.type === filter);

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'buy': return '🛒';
      case 'sell': return '💰';
      case 'redeem': return '🎁';
      case 'create_vault': return '🏦';
      default: return '📋';
    }
  };

  if (!account) {
    return (
      <div style={{ 
        padding: '2rem', 
        textAlign: 'center', 
        color: '#aaa',
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: '10px'
      }}>
        Connect your wallet to view transaction history
      </div>
    );
  }

  return (
    <div style={{ 
      marginTop: '2rem',
      padding: '2rem',
      backgroundColor: 'rgba(255,255,255,0.1)',
      borderRadius: '10px',
      backdropFilter: 'blur(10px)'
    }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '1.5rem',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <h2 style={{ 
          fontSize: '1.8rem', 
          color: '#ffd700',
          margin: 0
        }}>
          Transaction History
        </h2>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['all', 'buy', 'sell', 'redeem', 'create_vault'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: filter === f ? '#4ecdc4' : 'rgba(255,255,255,0.1)',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                color: 'white',
                fontWeight: filter === f ? 'bold' : 'normal',
                textTransform: 'capitalize'
              }}
            >
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#aaa' }}>
          Loading transactions...
        </div>
      ) : filteredTransactions.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#aaa' }}>
          No transactions found
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredTransactions.map((tx) => (
            <div
              key={tx.id}
              style={{
                backgroundColor: 'rgba(255,255,255,0.05)',
                padding: '1.5rem',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.1)',
                transition: 'all 0.3s ease',
                cursor: 'pointer'
              }}
              onClick={() => setExpandedTx(expandedTx === tx.id ? null : tx.id)}
            >
              {/* Header Row */}
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '1rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ 
                    fontSize: '2rem',
                    width: '50px',
                    height: '50px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '50%'
                  }}>
                    {getTransactionIcon(tx.type)}
                  </div>
                  <div>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.5rem',
                      marginBottom: '0.25rem'
                    }}>
                      <span style={{ 
                        color: getTypeColor(tx.type),
                        fontWeight: 'bold',
                        fontSize: '1.1rem',
                        textTransform: 'uppercase'
                      }}>
                        {tx.type.replace('_', ' ')}
                      </span>
                      {getStatusBadge(tx.status)}
                    </div>
                    <div style={{ fontSize: '0.9rem', color: '#aaa' }}>
                      Vault #{tx.vaultId} • {formatTimeAgo(tx.timestamp)}
                    </div>
                  </div>
                </div>
                
                <div style={{ textAlign: 'right' }}>
                  {tx.totalCost && (
                    <div style={{ 
                      fontSize: '1.2rem', 
                      fontWeight: 'bold',
                      color: tx.type === 'buy' ? '#4ecdc4' : '#ff6b6b'
                    }}>
                      {tx.type === 'buy' ? '-' : '+'}{tx.totalCost.toFixed(4)} ETH
                    </div>
                  )}
                  <div style={{ fontSize: '0.8rem', color: '#666' }}>
                    {tx.blockNumber ? `Block #${tx.blockNumber}` : 'Pending'}
                  </div>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedTx === tx.id && (
                <div style={{ 
                  paddingTop: '1rem',
                  borderTop: '1px solid rgba(255,255,255,0.1)'
                }}>
                  <div style={{ 
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '1rem'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.8rem', color: '#888' }}>Amount</div>
                      <div style={{ fontSize: '1rem', color: 'white' }}>
                        {tx.amount} fractions
                      </div>
                    </div>
                    
                    {tx.price && (
                      <div>
                        <div style={{ fontSize: '0.8rem', color: '#888' }}>Price per Fraction</div>
                        <div style={{ fontSize: '1rem', color: 'white' }}>
                          {tx.price.toFixed(4)} ETH
                        </div>
                      </div>
                    )}
                    
                    <div>
                      <div style={{ fontSize: '0.8rem', color: '#888' }}>From</div>
                      <div style={{ fontSize: '0.9rem', color: '#4ecdc4', fontFamily: 'monospace' }}>
                        {tx.from?.substring(0, 10)}...
                      </div>
                    </div>
                    
                    <div>
                      <div style={{ fontSize: '0.8rem', color: '#888' }}>To</div>
                      <div style={{ fontSize: '0.9rem', color: '#ff6b6b', fontFamily: 'monospace' }}>
                        {tx.to?.substring(0, 10)}...
                      </div>
                    </div>
                    
                    {tx.nftContract && (
                      <div>
                        <div style={{ fontSize: '0.8rem', color: '#888' }}>NFT Contract</div>
                        <div style={{ fontSize: '0.9rem', color: '#ffd700', fontFamily: 'monospace' }}>
                          {tx.nftContract.substring(0, 10)}...
                        </div>
                      </div>
                    )}
                    
                    {tx.tokenId !== undefined && (
                      <div>
                        <div style={{ fontSize: '0.8rem', color: '#888' }}>Token ID</div>
                        <div style={{ fontSize: '1rem', color: 'white' }}>
                          #{tx.tokenId}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div style={{ 
                    marginTop: '1rem',
                    paddingTop: '1rem',
                    borderTop: '1px solid rgba(255,255,255,0.1)'
                  }}>
                    <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: '0.5rem' }}>
                      Transaction Hash
                    </div>
                    <a
                      href={`https://etherscan.io/tx/${tx.hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: '#4ecdc4',
                        textDecoration: 'none',
                        fontFamily: 'monospace',
                        fontSize: '0.9rem',
                        wordBreak: 'break-all'
                      }}
                    >
                      {tx.hash}
                    </a>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Summary Stats */}
      <div style={{ 
        marginTop: '2rem',
        padding: '1.5rem',
        backgroundColor: 'rgba(0,0,0,0.2)',
        borderRadius: '8px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '1rem'
      }}>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#888' }}>Total Transactions</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'white' }}>
            {transactions.length}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#888' }}>Buys</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#4ecdc4' }}>
            {transactions.filter(t => t.type === 'buy').length}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#888' }}>Sells</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#ff6b6b' }}>
            {transactions.filter(t => t.type === 'sell').length}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#888' }}>Redeemed</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#95e1d3' }}>
            {transactions.filter(t => t.type === 'redeem').length}
          </div>
        </div>
      </div>
    </div>
  );
}
