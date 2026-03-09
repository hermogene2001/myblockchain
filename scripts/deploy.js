const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // Deploy VaultFactory with platform treasury and fee
  const platformTreasury = deployer.address; // For demo, use deployer as treasury
  const creationFee = ethers.parseEther("0.01"); // 0.01 ETH creation fee
  
  const VaultFactory = await ethers.getContractFactory("VaultFactory");
  const vaultFactory = await VaultFactory.deploy(platformTreasury, creationFee);
  await vaultFactory.waitForDeployment();
  console.log("VaultFactory deployed to:", await vaultFactory.getAddress());

  // Deploy FractionalMarketplace
  const Marketplace = await ethers.getContractFactory("FractionalMarketplace");
  const marketplace = await Marketplace.deploy(platformTreasury);
  await marketplace.waitForDeployment();
  console.log("FractionalMarketplace deployed to:", await marketplace.getAddress());

  console.log("\nDeployment complete!");
  console.log("Platform Treasury:", platformTreasury);
  console.log("Vault Creation Fee:", ethers.formatEther(creationFee), "ETH");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});