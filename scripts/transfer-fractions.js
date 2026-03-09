const { ethers } = require('hardhat');

async function main() {
  console.log('Transferring fractions from vault to owner...\n');

  // Configuration - UPDATE THESE VALUES
  const VAULT_ADDRESS = '0xB6C47195B8c8CA224B51359AaE6d2093333Bd65d'; // Your vault address
  const FRACTION_TOKEN_ADDRESS = '0x...'; // Will be fetched automatically
  
  // Get signer
  const [signer] = await ethers.getSigners();
  console.log('Using account:', signer.address);

  // Get vault contract
  const FractionalVault = await ethers.getContractFactory('FractionalVault');
  const vault = FractionalVault.attach(VAULT_ADDRESS);
  
  // Get fraction token address
  const fractionTokenAddress = await vault.fractionToken();
  console.log('Fraction token:', fractionTokenAddress);
  
  // Check if already fractionalized
  const isFractionalized = await vault.isFractionalized();
  if (!isFractionalized) {
    console.log('❌ Vault not fractionalized yet!');
    return;
  }
  
  // Get fraction token contract with transferFrom ABI
  const ERC20_ABI = [
    "function balanceOf(address owner) view returns (uint256)",
    "function transferFrom(address from, address to, uint256 amount) returns (bool)",
    "function approve(address spender, uint256 amount) returns (bool)"
  ];
  
  const fractionToken = new ethers.Contract(fractionTokenAddress, ERC20_ABI, signer);
  
  // Check vault balance
  const vaultBalance = await fractionToken.balanceOf(VAULT_ADDRESS);
  const ownerBalance = await fractionToken.balanceOf(signer.address);
  
  console.log('\n📊 Current Balances:');
  console.log('   Vault balance:', ethers.formatEther(vaultBalance));
  console.log('   Your balance:', ethers.formatEther(ownerBalance));
  
  if (vaultBalance === 0n) {
    console.log('❌ No fractions in vault to transfer');
    return;
  }
  
  // Transfer all fractions from vault to owner
  console.log('\n🔄 Transferring', ethers.formatEther(vaultBalance), 'fractions to owner...');
  
  // Note: This will fail because vault hasn't approved the transfer
  // We need to call it from the vault context or add claimFractions function
  try {
    const tx = await fractionToken.transferFrom(VAULT_ADDRESS, signer.address, vaultBalance);
    await tx.wait();
    console.log('✅ Successfully transferred fractions!');
  } catch (error) {
    console.log('❌ Transfer failed (expected - vault needs to approve):', error.message);
    console.log('\n💡 Solution: Use the claimFractions() function on the vault contract');
    console.log('   OR deploy a new vault with the updated contract that has claimFractions()');
  }
  
  // Try calling claimFractions if it exists
  try {
    console.log('\n🎁 Attempting to call claimFractions()...');
    const claimTx = await vault.claimFractions();
    await claimTx.wait();
    console.log('✅ Fractions claimed successfully!');
    
    const newOwnerBalance = await fractionToken.balanceOf(signer.address);
    console.log('📊 Your new balance:', ethers.formatEther(newOwnerBalance));
  } catch (error) {
    console.log('❌ claimFractions() not available on this vault');
    console.log('   This vault was deployed before claimFractions() was added');
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
