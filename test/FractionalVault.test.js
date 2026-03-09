const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("FractionalVault", function () {
  let fractionalVault, nftContract, owner, user;

  beforeEach(async function () {
    [owner, user] = await ethers.getSigners();

    // Deploy mock NFT
    const MockNFT = await ethers.getContractFactory("MockERC721");
    nftContract = await MockNFT.deploy();
    await nftContract.waitForDeployment();

    // Mint NFT to owner
    await nftContract.mint(owner.address, 1);

    const FractionalVault = await ethers.getContractFactory("FractionalVault");
    fractionalVault = await FractionalVault.deploy(nftContract.address, 1, 1000, owner.address);
    await fractionalVault.waitForDeployment();

    // Approve and fractionalize
    await nftContract.approve(fractionalVault.address, 1);
    await fractionalVault.fractionalize();
  });

  it("Should lock NFT and mint fractions", async function () {
    expect(await nftContract.ownerOf(1)).to.equal(fractionalVault.address);
    // FractionToken is deployed and tokens transferred to owner
  });

  it("Should redeem NFT when all fractions burned", async function () {
    const fractionTokenAddr = await fractionalVault.fractionToken();
    const FractionToken = await ethers.getContractFactory("FractionToken");
    const tokenContract = FractionToken.attach(fractionTokenAddr);
    await tokenContract.connect(owner).burn(owner.address, 1000);
    await fractionalVault.connect(owner).redeem(1000);
    expect(await nftContract.ownerOf(1)).to.equal(owner.address);
  });
});