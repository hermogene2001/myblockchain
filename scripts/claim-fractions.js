const { ethers } = require('hardhat');

async function main() {
  console.log('🎁 Claiming fractions from vault...\n');

  const VAULT_ADDRESS = '0xa16E02E87b7454126E5E10d957A927A7F5B5d2be'; // Your fresh vault
  
  const [signer] = await ethers.getSigners();
  console.log('Using account:', signer.address);
  console.log('Vault:', VAULT_ADDRESS);

  const FractionalVault = await ethers.getContractFactory('FractionalVault');
  const vault = FractionalVault.attach(VAULT_ADDRESS);
  
  // Check if fractionalized
  const isFractionalized = await vault.isFractionalized();
  if (!isFractionalized) {
    console.log('❌ Vault not fractionalized yet');
    return;
  }
  
  const fractionTokenAddress = await vault.fractionToken();
  console.log('Fraction token:', fractionTokenAddress);
  
  // Check balances before
  const ERC20_ABI = ["function balanceOf(address owner) view returns (uint256)"];
  const fractionToken = new ethers.Contract(fractionTokenAddress, ERC20_ABI, signer);
  
  const vaultBalance = await fractionToken.balanceOf(VAULT_ADDRESS);
  const ownerBalance = await fractionToken.balanceOf(signer.address);
  
  console.log('\n📊 Before claiming:');
  console.log('   Vault balance:', ethers.formatEther(vaultBalance));
  console.log('   Your balance:', ethers.formatEther(ownerBalance));
  
  // Call claimFractions
  console.log('\n🎁 Calling claimFractions()...');
  const tx = await vault.claimFractions();
  await tx.wait();
  console.log('✅ Fractions claimed successfully!');
  
  // Check balances after
  const newVaultBalance = await fractionToken.balanceOf(VAULT_ADDRESS);
  const newOwnerBalance = await fractionToken.balanceOf(signer.address);
  
  console.log('\n📊 After claiming:');
  console.log('   Vault balance:', ethers.formatEther(newVaultBalance));
  console.log('   Your balance:', ethers.formatEther(newOwnerBalance));
  
  console.log('\n🎉 You can now sell fractions on the marketplace!');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
