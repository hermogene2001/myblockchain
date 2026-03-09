const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("VaultFactory", function () {
  it("Should create a vault", async function () {
    const [owner] = await ethers.getSigners();

    const VaultFactory = await ethers.getContractFactory("VaultFactory");
    const vaultFactory = await VaultFactory.deploy();
    await vaultFactory.waitForDeployment();

    // Mock NFT contract for testing
    const MockNFT = await ethers.getContractFactory("MockERC721");
    const mockNFT = await MockNFT.deploy();
    await mockNFT.waitForDeployment();

    // Mint NFT to owner
    await mockNFT.mint(owner.address, 1);

    const createVaultTx = await vaultFactory.createVault(mockNFT.address, 1, 100);
    await createVaultTx.wait();

    // Get vault address from event
    const events = await vaultFactory.queryFilter("VaultCreated");
    const vaultAddress = events[0].args.vault;

    expect(vaultAddress).to.not.equal(ethers.ZeroAddress);
  });
});