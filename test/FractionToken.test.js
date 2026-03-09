const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("FractionToken", function () {
  let fractionToken;

  beforeEach(async function () {
    const FractionToken = await ethers.getContractFactory("FractionToken");
    fractionToken = await FractionToken.deploy(1000);
    await fractionToken.waitForDeployment();
  });

  it("Should mint initial supply", async function () {
    const totalSupply = await fractionToken.totalSupply();
    expect(totalSupply).to.equal(1000);
  });

  it("Should burn tokens", async function () {
    const [owner] = await ethers.getSigners();
    await fractionToken.burn(owner.address, 100);
    const totalSupply = await fractionToken.totalSupply();
    expect(totalSupply).to.equal(900);
  });
});