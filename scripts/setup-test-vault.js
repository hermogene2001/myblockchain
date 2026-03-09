const hre = require("hardhat");
const { ethers } = hre;

async function main() {
  console.log('Minting test NFT and creating vault...\n');

  // Get signer
  const [signer] = await ethers.getSigners();
  console.log('Using account:', signer.address);

  // Deploy MockERC721 if not already deployed
  const MockERC721 = await ethers.getContractFactory('MockERC721');
  let mockNFT;
  
  try {
    // Try to attach to existing contract
    mockNFT = MockERC721.attach('0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0');
    await mockNFT.name();
    console.log('✅ Using existing MockERC721 at:', await mockNFT.getAddress());
  } catch (error) {
    // Deploy new contract
    mockNFT = await MockERC721.deploy();
    await mockNFT.waitForDeployment();
    console.log('✅ MockERC721 deployed to:', await mockNFT.getAddress());
  }

  // Mint an NFT
  console.log('\n🎨 Minting NFT...');
  const tokenId = BigInt(Date.now()) * 1000n + BigInt(Math.floor(Math.random() * 1000)); // Use unique token ID based on timestamp in milliseconds + random
  
  try {
    const mintTx = await mockNFT.mint(signer.address, tokenId);
    await mintTx.wait();
    console.log('✅ NFT minted successfully! Token ID:', tokenId.toString());
  } catch (error) {
    if (error.message.includes('Token ID already exists')) {
      console.log('⚠️  Token ID already exists, generating new one...');
      const retryTokenId = BigInt(Date.now()) * 1000n + BigInt(Math.floor(Math.random() * 1000));
      const mintTx = await mockNFT.mint(signer.address, retryTokenId);
      await mintTx.wait();
      console.log('✅ NFT minted successfully! Token ID:', retryTokenId.toString());
    } else {
      throw error;
    }
  }

  // Deploy VaultFactory if needed
  const VaultFactory = await ethers.getContractFactory('VaultFactory');
  let vaultFactory;
  
  try {
    vaultFactory = VaultFactory.attach('0x5FbDB2315678afecb367f032d93F642f64180aa3');
    console.log('\n✅ Using existing VaultFactory');
  } catch (error) {
    vaultFactory = await VaultFactory.deploy(ethers.parseEther('0.01'));
    await vaultFactory.waitForDeployment();
    console.log('VaultFactory deployed to:', await vaultFactory.getAddress());
  }

  // Approve VaultFactory to spend NFT
  console.log('\n📝 Approving VaultFactory to spend NFT...');
  const approveTx = await mockNFT.setApprovalForAll(await vaultFactory.getAddress(), true);
  await approveTx.wait();
  console.log('✅ Approval successful!');

  // Create vault
  console.log('\n🏛️ Creating vault...');
  const TOTAL_SUPPLY = ethers.parseEther('1000'); // 1000 tokens with 18 decimals
  const FEE = ethers.parseEther('0.01');
  
  // Check if vault already exists
  const nftKey = await vaultFactory.getVaultKey(await mockNFT.getAddress(), tokenId);
  const vaultExists = await vaultFactory.nftVaultExists(nftKey);
  
  let vaultAddress;
  if (vaultExists) {
    console.log('⚠️  Vault already exists for this NFT!');
    // Find existing vault by searching through events
    const filter = vaultFactory.filters.VaultCreated(null, await mockNFT.getAddress(), tokenId, null);
    const events = await vaultFactory.queryFilter(filter);
    if (events.length > 0) {
      const lastEvent = events[events.length - 1];
      vaultAddress = lastEvent.args.vault;
      console.log('📍 Using existing vault at:', vaultAddress);
    } else {
      throw new Error('Vault exists in mapping but no event found');
    }
  } else {
    const createVaultTx = await vaultFactory.createVault(
      await mockNFT.getAddress(),
      tokenId,
      TOTAL_SUPPLY,
      { value: FEE }
    );
    await createVaultTx.wait();
    console.log('✅ Vault created successfully!');

    // Get vault address from event
    const receipt = await createVaultTx.wait();
    const event = receipt.logs.find(log => {
      try {
        const parsed = vaultFactory.interface.parseLog(log);
        return parsed && parsed.name === 'VaultCreated';
      } catch {
        return false;
      }
    });

    if (event) {
      const parsed = vaultFactory.interface.parseLog(event);
      vaultAddress = parsed.args.vault;
      console.log('📍 Vault Address:', vaultAddress);
    }
  }

  // Approve vault contract to spend NFT
  console.log('\n📝 Approving vault contract to spend NFT...');
  const approveVaultTx = await mockNFT.setApprovalForAll(vaultAddress, true);
  await approveVaultTx.wait();
  console.log('✅ Vault approval successful!');

  // Fractionalize the vault
  console.log('\n✂️ Fractionalizing vault...');
  const FractionalVault = await ethers.getContractFactory('FractionalVault');
  const vaultContract = FractionalVault.attach(vaultAddress);
  
  const fractionalizeTx = await vaultContract.fractionalize();
  await fractionalizeTx.wait();
  console.log('✅ Vault fractionalized! (Fractions remain in vault contract)');

  // Get fraction token address
  const fractionTokenAddress = await vaultContract.fractionToken();
  console.log('🪙 Fraction Token:', fractionTokenAddress);

  // Claim fractions to owner
  console.log('\n💰 Claiming fractions from vault...');
  const claimTx = await vaultContract.claimFractions();
  await claimTx.wait();
  console.log('✅ Fractions claimed to owner!');

  // Check vault's fraction balance (should be 0 now)
  const ERC20_ABI = [
    {"constant":true,"inputs":[],"name":"totalSupply","outputs":[{"name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},
    {"constant":true,"inputs":[{"name":"_owner","type":"address"}],"name":"balanceOf","outputs":[{"name":"","type":"uint256"}],"payable":false,"stateMutability":"view","type":"function"},
    {"constant":false,"inputs":[{"name":"spender","type":"address"},{"name":"value","type":"uint256"}],"name":"approve","outputs":[{"name":"","type":"bool"}],"payable":false,"stateMutability":"nonpayable","type":"function"},
    {"constant":false,"inputs":[{"name":"to","type":"address"},{"name":"value","type":"uint256"}],"name":"transfer","outputs":[{"name":"","type":"bool"}],"payable":false,"stateMutability":"nonpayable","type":"function"}
  ];
  const FRACTION_TOKEN_ABI = [
    ...ERC20_ABI,
    {"inputs":[],"name":"owner","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"}
  ];
  
  const fractionTokenContract = new ethers.Contract(fractionTokenAddress, FRACTION_TOKEN_ABI, signer);
  
  const totalSupply = await fractionTokenContract.totalSupply();
  const vaultBalance = await fractionTokenContract.balanceOf(vaultAddress);
  const ownerBalanceCheck = await fractionTokenContract.balanceOf(signer.address);
  const tokenOwner = await fractionTokenContract.owner();
  
  console.log('📊 Total Supply:', ethers.formatEther(totalSupply));
  console.log('💰 Vault fraction balance:', ethers.formatEther(vaultBalance));
  console.log('💰 Your fraction balance:', ethers.formatEther(ownerBalanceCheck));
  console.log('👤 Token Owner:', tokenOwner);

  console.log('\n💰 Checking balances after claim...');
  const FractionalMarketplace = await ethers.getContractFactory('FractionalMarketplace');
  let marketplace;
  
  try {
    marketplace = FractionalMarketplace.attach('0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512');
    console.log('\n✅ Using existing Marketplace');
  } catch (error) {
    marketplace = await FractionalMarketplace.deploy();
    await marketplace.waitForDeployment();
    console.log('Marketplace deployed to:', await marketplace.getAddress());
  }

  // Approve marketplace to spend fraction tokens
  console.log('\n📝 Approving marketplace to spend fractions...');
  const approveMarketplaceTx = await fractionTokenContract.approve(await marketplace.getAddress(), ethers.parseEther('1000'));
  await approveMarketplaceTx.wait();
  console.log('✅ Marketplace approval successful!');

  // Create marketplace listing
  console.log('\n🏪 Creating marketplace listing...');
  const LISTING_AMOUNT = 500; // Sell 500 out of 1000 fractions
  const PRICE_PER_FRACTION = '0.001'; // 0.001 ETH per fraction
  
  const createListingTx = await marketplace.createListing(
    vaultAddress,
    fractionTokenAddress,
    BigInt(LISTING_AMOUNT),
    ethers.parseEther(PRICE_PER_FRACTION)
  );
  await createListingTx.wait();
  console.log('✅ Marketplace listing created!');
  console.log(`   Selling ${LISTING_AMOUNT} fractions at ${PRICE_PER_FRACTION} ETH each`);
  console.log(`   Total value: ${(LISTING_AMOUNT * parseFloat(PRICE_PER_FRACTION)).toFixed(4)} ETH`);

  console.log('\n🎉 Setup complete! You can now:');
  console.log('1. View your vault in the frontend');
  console.log('2. Sell fractions via the Trade Panel');
  console.log('3. Or buy more fractions from other listings');
  console.log('\nVault Details:');
  console.log('- NFT Contract:', await mockNFT.getAddress());
  console.log('- Token ID:', tokenId.toString());
  console.log('- Vault Address:', vaultAddress);
  console.log('- Fraction Token:', fractionTokenAddress);
  console.log('- Total Supply:', ethers.formatEther(totalSupply));
  console.log('- Your Balance:', ethers.formatEther(await fractionTokenContract.balanceOf(signer.address)), 'fractions');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
