const { ethers } = require('hardhat');

async function main() {
  console.log('🎨 Minting a fresh MockERC721 NFT for testing...\n');

  const [signer] = await ethers.getSigners();
  console.log('Using account:', signer.address);

  // Get MockERC721 contract
  const MockERC721 = await ethers.getContractFactory('MockERC721');
  const mockNFT = '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0';
  const nftContract = MockERC721.attach(mockNFT);

  // Generate unique token ID based on timestamp
  const tokenId = Math.floor(Date.now() / 1000);
  console.log('Minting NFT with Token ID:', tokenId);

  const tx = await nftContract.mint(signer.address, BigInt(tokenId));
  await tx.wait();

  console.log('✅ NFT minted successfully!');
  console.log('📋 Details:');
  console.log('   Contract:', mockNFT);
  console.log('   Token ID:', tokenId);
  console.log('   Owner:', signer.address);
  console.log('\n💡 Use this Token ID in the Split NFT panel!');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
