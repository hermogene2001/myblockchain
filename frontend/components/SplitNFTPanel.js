'use client';
import { useState } from 'react';
import { ethers } from 'ethers';
import { getVaultFactoryContract, getERC721Contract } from '../utils/contract';

export default function SplitNFTPanel({ onVaultCreated }) {
  const [nftContract, setNftContract] = useState('');
  const [tokenId, setTokenId] = useState('');
  const [totalSupply, setTotalSupply] = useState('1000');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [step, setStep] = useState(0); // 0: Form, 1: Approving, 2: Creating Vault, 3: Fractionalizing

  const handleSplitNFT = async () => {
    if (!nftContract || !tokenId || !totalSupply) {
      setMessage('❌ Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      
      // Get provider and signer
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      // Step 1: Approve VaultFactory to spend NFT
      setStep(1);
      setMessage('📝 Step 1/3: Approving vault to spend your NFT...');
      
      const nftContractInstance = getERC721Contract(nftContract, signer);
      const vaultFactory = getVaultFactoryContract(signer);
      
      const approveTx = await nftContractInstance.approve(await vaultFactory.getAddress(), tokenId);
      await approveTx.wait();
      
      // Step 2: Create Vault
      setStep(2);
      setMessage('🏛️ Step 2/3: Creating vault and locking NFT...');
      
      // Check if vault already exists
      const nftKey = await vaultFactory.getVaultKey(nftContract, BigInt(tokenId));
      const vaultExists = await vaultFactory.nftVaultExists(nftKey);
      
      if (vaultExists) {
        setMessage('⚠️  A vault already exists for this NFT! Cannot create duplicate vault.');
        setLoading(false);
        return;
      }
      
      const creationFee = ethers.parseEther('0.01');
      const createVaultTx = await vaultFactory.createVault(
        nftContract,
        BigInt(tokenId),
        ethers.parseEther(totalSupply),
        { value: creationFee }
      );
      
      const receipt = await createVaultTx.wait();
      
      // Get vault address from event
      const event = receipt.logs.find(log => {
        try {
          const parsed = vaultFactory.interface.parseLog(log);
          return parsed && parsed.name === 'VaultCreated';
        } catch {
          return false;
        }
      });
      
      let vaultAddress;
      if (event) {
        const parsed = vaultFactory.interface.parseLog(event);
        vaultAddress = parsed.args.vault;
        console.log('Vault created at:', vaultAddress);
      } else {
        throw new Error('Could not find vault address in transaction');
      }
      
      // Step 3: Fractionalize
      setStep(3);
      setMessage('✂️ Step 3/3: Fractionalizing NFT into tokens...');
      
      const FractionalVault = await ethers.getContractFactory('FractionalVault', signer);
      const vaultContract = FractionalVault.attach(vaultAddress);
      
      const fractionalizeTx = await vaultContract.fractionalize();
      await fractionalizeTx.wait();
      
      // Claim fractions to owner
      const claimTx = await vaultContract.claimFractions();
      await claimTx.wait();
      
      setMessage('✅ NFT successfully split into ' + totalSupply + ' fraction tokens!');
      
      // Notify parent component
      if (onVaultCreated) {
        setTimeout(() => {
          onVaultCreated({
            vaultAddress,
            nftContract,
            tokenId,
            totalSupply
          });
        }, 1000);
      }
      
      // Reset form
      setTimeout(() => {
        setNftContract('');
        setTokenId('');
        setTotalSupply('1000');
        setMessage('');
        setStep(0);
      }, 3000);
      
    } catch (error) {
      console.error('Split NFT error:', error);
      if (error.code === 4001) {
        setMessage('❌ Transaction rejected by user');
      } else if (error.message.includes('insufficient funds')) {
        setMessage('❌ Insufficient funds for gas fees');
      } else {
        setMessage('❌ Error: ' + (error.reason || error.message));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      padding: '2rem', 
      backgroundColor: 'rgba(255,255,255,0.1)', 
      borderRadius: '10px',
      maxWidth: '600px',
      margin: '2rem auto'
    }}>
      <h2 style={{ color: '#ffd700', marginBottom: '1rem', textAlign: 'center' }}>
        🔪 Split Your NFT into Fractions
      </h2>
      
      <p style={{ textAlign: 'center', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        Lock your NFT in a vault and receive fraction tokens that can be traded individually
      </p>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            NFT Contract Address
          </label>
          <input
            type="text"
            placeholder="0x..."
            value={nftContract}
            onChange={(e) => setNftContract(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: '5px',
              border: '1px solid rgba(255,255,255,0.2)',
              backgroundColor: 'rgba(255,255,255,0.1)',
              color: 'white',
              fontSize: '0.9rem'
            }}
          />
        </div>
        
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Token ID
          </label>
          <input
            type="number"
            placeholder="Enter NFT Token ID"
            value={tokenId}
            onChange={(e) => setTokenId(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: '5px',
              border: '1px solid rgba(255,255,255,0.2)',
              backgroundColor: 'rgba(255,255,255,0.1)',
              color: 'white',
              fontSize: '0.9rem'
            }}
          />
        </div>
        
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
            Number of Fraction Tokens
          </label>
          <input
            type="number"
            placeholder="e.g., 1000"
            value={totalSupply}
            onChange={(e) => setTotalSupply(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: '5px',
              border: '1px solid rgba(255,255,255,0.2)',
              backgroundColor: 'rgba(255,255,255,0.1)',
              color: 'white',
              fontSize: '0.9rem'
            }}
          />
        </div>
        
        <div style={{ 
          padding: '1rem', 
          backgroundColor: 'rgba(0,0,0,0.2)', 
          borderRadius: '5px',
          fontSize: '0.85rem'
        }}>
          <h4 style={{ marginBottom: '0.5rem', color: '#ffd700' }}>💰 Costs:</h4>
          <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
            <li>Vault Creation Fee: <strong>0.01 ETH</strong></li>
            <li>Gas Fees: <strong>~0.001-0.003 ETH</strong> (varies)</li>
          </ul>
        </div>
        
        {message && (
          <div style={{ 
            padding: '1rem', 
            backgroundColor: message.includes('✅') ? 'rgba(0,255,0,0.2)' : 'rgba(255,0,0,0.2)',
            borderRadius: '5px',
            textAlign: 'center',
            fontWeight: 'bold'
          }}>
            {message}
          </div>
        )}
        
        <button
          onClick={handleSplitNFT}
          disabled={loading || !nftContract || !tokenId || !totalSupply}
          style={{
            padding: '1rem 2rem',
            backgroundColor: loading || !nftContract || !tokenId || !totalSupply ? 'gray' : '#4ecdc4',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: loading || !nftContract || !tokenId || !totalSupply ? 'not-allowed' : 'pointer',
            fontWeight: 'bold',
            fontSize: '1rem',
            marginTop: '0.5rem',
            transition: 'all 0.3s'
          }}
        >
          {loading ? (
            step === 1 ? '⏳ Approving...' :
            step === 2 ? '⏳ Creating Vault...' :
            step === 3 ? '⏳ Fractionalizing...' :
            'Processing...'
          ) : (
            '🔪 Split NFT into Fractions'
          )}
        </button>
      </div>
      
      <div style={{ 
        marginTop: '1.5rem', 
        padding: '1rem', 
        backgroundColor: 'rgba(0,0,0,0.2)', 
        borderRadius: '5px',
        fontSize: '0.85rem'
      }}>
        <h4 style={{ marginBottom: '0.5rem', color: '#ffd700' }}>ℹ️ How It Works:</h4>
        <ol style={{ margin: 0, paddingLeft: '1.2rem' }}>
          <li><strong>Approve:</strong> Allow the vault to access your NFT</li>
          <li><strong>Create Vault:</strong> Lock your NFT in a secure smart contract vault</li>
          <li><strong>Fractionalize:</strong> Receive fraction tokens representing ownership shares</li>
          <li><strong>Trade:</strong> Sell your fraction tokens on the marketplace</li>
        </ol>
      </div>
    </div>
  );
}
