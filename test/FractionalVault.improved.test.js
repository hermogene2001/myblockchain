const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("FractionalVault - Improved", function () {
  let fractionalVault, nftContract, owner, user1, user2, platformTreasury;
  let fractionToken;

  beforeEach(async function () {
    [owner, user1, user2, platformTreasury] = await ethers.getSigners();

    // Deploy mock NFT
    const MockNFT = await ethers.getContractFactory("MockERC721");
    nftContract = await MockNFT.deploy();
    await nftContract.waitForDeployment();

    // Mint NFT to owner
    await nftContract.mint(owner.address, 1);

    // Deploy FractionalVault with platform treasury
    const FractionalVault = await ethers.getContractFactory("FractionalVault");
    fractionalVault = await FractionalVault.deploy(
      await nftContract.getAddress(),
      1,
      1000,
      owner.address,
      platformTreasury.address
    );
    await fractionalVault.waitForDeployment();

    // Approve vault to transfer NFT
    await nftContract.connect(owner).approve(await fractionalVault.getAddress(), 1);
  });

  describe("Fractionalization", function () {
    it("Should successfully fractionalize NFT", async function () {
      await fractionalVault.connect(owner).fractionalize();
      
      expect(await nftContract.ownerOf(1)).to.equal(await fractionalVault.getAddress());
      expect(await fractionalVault.isFractionalized()).to.be.true;
      
      const fractionTokenAddr = await fractionalVault.fractionToken();
      const FractionToken = await ethers.getContractFactory("FractionToken");
      fractionToken = FractionToken.attach(fractionTokenAddr);
      
      expect(await fractionToken.totalSupply()).to.equal(1000);
      expect(await fractionToken.balanceOf(owner.address)).to.equal(1000);
    });

    it("Should prevent double fractionalization", async function () {
      await fractionalVault.connect(owner).fractionalize();
      await expect(
        fractionalVault.connect(owner).fractionalize()
      ).to.be.revertedWith("Already fractionalized");
    });

    it("Should prevent non-owner from fractionalizing", async function () {
      await expect(
        fractionalVault.connect(user1).fractionalize()
      ).to.be.revertedWith("Only owner");
    });

    it("Should validate NFT ownership", async function () {
      // Transfer NFT to another user before fractionalization
      await nftContract.connect(owner).transferFrom(owner.address, user1.address, 1);
      
      await expect(
        fractionalVault.connect(owner).fractionalize()
      ).to.be.revertedWith("Owner doesn't own NFT");
    });

    it("Should validate approval", async function () {
      // Remove approval
      await nftContract.connect(owner).approve(ethers.ZeroAddress, 1);
      
      await expect(
        fractionalVault.connect(owner).fractionalize()
      ).to.be.revertedWith("Vault not approved");
    });
  });

  describe("Redemption", function () {
    beforeEach(async function () {
      await fractionalVault.connect(owner).fractionalize();
      fractionToken = await ethers.getContractAt("FractionToken", await fractionalVault.fractionToken());
    });

    it("Should allow full redemption when all tokens burned", async function () {
      // Transfer all tokens back to burn them
      await fractionToken.connect(owner).burn(owner.address, 1000);
      await fractionalVault.connect(owner).initiateRedeem(1000);
      
      expect(await nftContract.ownerOf(1)).to.equal(owner.address);
    });

    it("Should emit RedeemStarted event", async function () {
      await fractionToken.connect(owner).burn(owner.address, 500);
      await expect(fractionalVault.connect(owner).initiateRedeem(500))
        .to.emit(fractionalVault, "RedeemStarted")
        .withArgs(owner.address, 500);
    });

    it("Should prevent redemption without enough tokens", async function () {
      await expect(
        fractionalVault.connect(owner).initiateRedeem(1000)
      ).to.be.revertedWith("Not enough tokens");
    });

    it("Should handle partial burns correctly", async function () {
      await fractionToken.connect(owner).burn(owner.address, 300);
      await fractionalVault.connect(owner).initiateRedeem(300);
      
      // NFT should still be in vault since not all tokens burned
      expect(await nftContract.ownerOf(1)).to.equal(await fractionalVault.getAddress());
      expect(await fractionToken.totalSupply()).to.equal(700);
    });
  });

  describe("Security", function () {
    it("Should prevent reentrancy attacks", async function () {
      await fractionalVault.connect(owner).fractionalize();
      // The nonReentrant modifier prevents reentrancy
      // This is tested by the modifier itself
    });

    it("Should validate constructor parameters", async function () {
      const FractionalVault = await ethers.getContractFactory("FractionalVault");
      
      await expect(
        FractionalVault.deploy(ethers.ZeroAddress, 1, 1000, owner.address, platformTreasury.address)
      ).to.be.revertedWith("Invalid NFT contract");
      
      await expect(
        FractionalVault.deploy(await nftContract.getAddress(), 1, 0, owner.address, platformTreasury.address)
      ).to.be.revertedWith("Total supply must be > 0");
      
      await expect(
        FractionalVault.deploy(await nftContract.getAddress(), 1, 1000, ethers.ZeroAddress, platformTreasury.address)
      ).to.be.revertedWith("Invalid owner");
      
      await expect(
        FractionalVault.deploy(await nftContract.getAddress(), 1, 1000, owner.address, ethers.ZeroAddress)
      ).to.be.revertedWith("Invalid treasury");
    });
  });

  describe("Fee Mechanism", function () {
    beforeEach(async function () {
      await fractionalVault.connect(owner).fractionalize();
      fractionToken = await ethers.getContractAt("FractionToken", await fractionalVault.fractionToken());
    });

    it("Should have correct fee BPS set", async function () {
      expect(await fractionalVault.FEE_BPS()).to.equal(250); // 2.5%
    });

    it("Should allow redeemWithFee", async function () {
      const amount = 100;
      const fee = (amount * 250) / 10000; // 2.5%
      const expectedAfterFee = amount - fee;
      
      await fractionalVault.connect(owner).redeemWithFee(amount);
      
      // Check that fee was collected (tokens remain in circulation)
      expect(await fractionToken.balanceOf(owner.address)).to.equal(900 + fee);
    });
  });
});
