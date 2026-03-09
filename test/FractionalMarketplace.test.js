const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("FractionalMarketplace", function () {
  let marketplace, fractionToken, vault, owner, seller, buyer, platformTreasury;

  beforeEach(async function () {
    [owner, seller, buyer, platformTreasury] = await ethers.getSigners();

    // Deploy mock ERC20 (fraction token)
    const FractionToken = await ethers.getContractFactory("FractionToken");
    fractionToken = await FractionToken.deploy(10000, "Test Fraction", "TFRAC", seller.address);
    await fractionToken.waitForDeployment();

    // Deploy marketplace
    const Marketplace = await ethers.getContractFactory("FractionalMarketplace");
    marketplace = await Marketplace.deploy(platformTreasury.address);
    await marketplace.waitForDeployment();

    // Mock vault address
    vault = owner.address; // Using owner as mock vault for testing
  });

  describe("Listing Creation", function () {
    it("Should create a listing successfully", async function () {
      const amount = 100;
      const pricePerToken = ethers.parseEther("0.01");

      await fractionToken.connect(seller).approve(await marketplace.getAddress(), amount);
      
      await expect(
        marketplace.connect(seller).createListing(
          vault,
          await fractionToken.getAddress(),
          amount,
          pricePerToken
        )
      ).to.emit(marketplace, "ListingCreated");

      const listing = await marketplace.listings(0);
      expect(listing.seller).to.equal(seller.address);
      expect(listing.amount).to.equal(amount);
      expect(listing.pricePerToken).to.equal(pricePerToken);
      expect(listing.active).to.be.true;
    });

    it("Should transfer tokens to marketplace on listing", async function () {
      const amount = 100;
      const pricePerToken = ethers.parseEther("0.01");

      await fractionToken.connect(seller).approve(await marketplace.getAddress(), amount);
      await marketplace.connect(seller).createListing(
        vault,
        await fractionToken.getAddress(),
        amount,
        pricePerToken
      );

      expect(await fractionToken.balanceOf(seller.address)).to.equal(9900);
      expect(await fractionToken.balanceOf(await marketplace.getAddress())).to.equal(amount);
    });

    it("Should prevent listing with insufficient balance", async function () {
      const amount = 20000; // More than seller has
      const pricePerToken = ethers.parseEther("0.01");

      await fractionToken.connect(seller).approve(await marketplace.getAddress(), amount);
      
      await expect(
        marketplace.connect(seller).createListing(
          vault,
          await fractionToken.getAddress(),
          amount,
          pricePerToken
        )
      ).to.be.revertedWith("Insufficient balance");
    });

    it("Should prevent listing without approval", async function () {
      const amount = 100;
      const pricePerToken = ethers.parseEther("0.01");

      await expect(
        marketplace.connect(seller).createListing(
          vault,
          await fractionToken.getAddress(),
          amount,
          pricePerToken
        )
      ).to.be.revertedWith("Insufficient allowance");
    });
  });

  describe("Buying Fractions", function () {
    let listingId;
    const amount = 100;
    const pricePerToken = ethers.parseEther("0.01");

    beforeEach(async function () {
      await fractionToken.connect(seller).approve(await marketplace.getAddress(), amount);
      await marketplace.connect(seller).createListing(
        vault,
        await fractionToken.getAddress(),
        amount,
        pricePerToken
      );
      listingId = 0;
    });

    it("Should allow buying fractions", async function () {
      const buyAmount = 50;
      const totalCost = buyAmount * pricePerToken;

      await expect(
        marketplace.connect(buyer).buyFractions(listingId, buyAmount, {
          value: totalCost
        })
      ).to.emit(marketplace, "ListingFilled");

      expect(await fractionToken.balanceOf(buyer.address)).to.equal(buyAmount);
    });

    it("Should distribute payment correctly", async function () {
      const buyAmount = 100;
      const totalCost = buyAmount * pricePerToken;
      const fee = (totalCost * 250n) / 10000n; // 2.5% fee
      const sellerProceeds = totalCost - fee;

      const sellerBalanceBefore = await ethers.provider.getBalance(seller.address);
      const platformBalanceBefore = await ethers.provider.getBalance(platformTreasury.address);

      await marketplace.connect(buyer).buyFractions(listingId, buyAmount, {
        value: totalCost
      });

      const sellerBalanceAfter = await ethers.provider.getBalance(seller.address);
      const platformBalanceAfter = await ethers.provider.getBalance(platformTreasury.address);

      expect(sellerBalanceAfter - sellerBalanceBefore).to.equal(sellerProceeds);
      expect(platformBalanceAfter - platformBalanceBefore).to.equal(fee);
    });

    it("Should update listing after partial purchase", async function () {
      const buyAmount = 30;
      const totalCost = buyAmount * pricePerToken;

      await marketplace.connect(buyer).buyFractions(listingId, buyAmount, {
        value: totalCost
      });

      const listing = await marketplace.listings(listingId);
      expect(listing.amount).to.equal(70);
      expect(listing.active).to.be.true;
    });

    it("Should deactivate listing when fully purchased", async function () {
      const totalCost = amount * pricePerToken;

      await marketplace.connect(buyer).buyFractions(listingId, amount, {
        value: totalCost
      });

      const listing = await marketplace.listings(listingId);
      expect(listing.amount).to.equal(0);
      expect(listing.active).to.be.false;
    });

    it("Should refund excess ETH", async function () {
      const buyAmount = 50;
      const totalCost = buyAmount * pricePerToken;
      const overpayment = ethers.parseEther("1"); // Send way too much

      const buyerBalanceBefore = await ethers.provider.getBalance(buyer.address);

      const tx = await marketplace.connect(buyer).buyFractions(listingId, buyAmount, {
        value: overpayment
      });
      const receipt = await tx.wait();
      const gasCost = receipt.gasUsed * receipt.baseFeePerGas;

      const buyerBalanceAfter = await ethers.provider.getBalance(buyer.address);
      
      // Buyer should get refund of overpayment minus gas
      const expectedRefund = overpayment - totalCost;
      expect(buyerBalanceBefore - buyerBalanceAfter - gasCost + expectedRefund).to.be.closeTo(0, ethers.parseEther("0.0001"));
    });

    it("Should prevent buying more than available", async function () {
      const buyAmount = 150; // More than listing has
      const totalCost = buyAmount * pricePerToken;

      await expect(
        marketplace.connect(buyer).buyFractions(listingId, buyAmount, {
          value: totalCost
        })
      ).to.be.reverted;
    });

    it("Should prevent buying from inactive listing", async function () {
      await marketplace.connect(seller).cancelListing(listingId);
      
      const buyAmount = 50;
      const totalCost = buyAmount * pricePerToken;

      await expect(
        marketplace.connect(buyer).buyFractions(listingId, buyAmount, {
          value: totalCost
        })
      ).to.be.revertedWith("Listing not active");
    });
  });

  describe("Cancel Listing", function () {
    it("Should allow seller to cancel listing", async function () {
      const amount = 100;
      const pricePerToken = ethers.parseEther("0.01");

      await fractionToken.connect(seller).approve(await marketplace.getAddress(), amount);
      await marketplace.connect(seller).createListing(
        vault,
        await fractionToken.getAddress(),
        amount,
        pricePerToken
      );

      await expect(marketplace.connect(seller).cancelListing(0))
        .to.emit(marketplace, "ListingCancelled");

      const listing = await marketplace.listings(0);
      expect(listing.active).to.be.false;
    });

    it("Should return tokens to seller on cancellation", async function () {
      const amount = 100;
      const pricePerToken = ethers.parseEther("0.01");

      await fractionToken.connect(seller).approve(await marketplace.getAddress(), amount);
      await marketplace.connect(seller).createListing(
        vault,
        await fractionToken.getAddress(),
        amount,
        pricePerToken
      );

      expect(await fractionToken.balanceOf(seller.address)).to.equal(9900);
      expect(await fractionToken.balanceOf(await marketplace.getAddress())).to.equal(amount);

      await marketplace.connect(seller).cancelListing(0);

      expect(await fractionToken.balanceOf(seller.address)).to.equal(10000);
      expect(await fractionToken.balanceOf(await marketplace.getAddress())).to.equal(0);
    });

    it("Should prevent non-seller from cancelling", async function () {
      const amount = 100;
      const pricePerToken = ethers.parseEther("0.01");

      await fractionToken.connect(seller).approve(await marketplace.getAddress(), amount);
      await marketplace.connect(seller).createListing(
        vault,
        await fractionToken.getAddress(),
        amount,
        pricePerToken
      );

      await expect(
        marketplace.connect(buyer).cancelListing(0)
      ).to.be.revertedWith("Not your listing");
    });
  });

  describe("Platform Fee Management", function () {
    it("Should allow treasury to update fee", async function () {
      await expect(
        marketplace.connect(platformTreasury).updatePlatformFee(500) // 5%
      ).to.emit(marketplace, "PlatformFeeUpdated");

      expect(await marketplace.platformFeeBps()).to.equal(500);
    });

    it("Should prevent non-treasury from updating fee", async function () {
      await expect(
        marketplace.connect(seller).updatePlatformFee(500)
      ).to.be.revertedWith("Only treasury can update");
    });

    it("Should prevent setting fee too high", async function () {
      await expect(
        marketplace.connect(platformTreasury).updatePlatformFee(1001) // > 10%
      ).to.be.revertedWith("Fee too high");
    });
  });

  describe("View Functions", function () {
    beforeEach(async function () {
      const amount = 100;
      const pricePerToken = ethers.parseEther("0.01");

      await fractionToken.connect(seller).approve(await marketplace.getAddress(), amount);
      await marketplace.connect(seller).createListing(
        vault,
        await fractionToken.getAddress(),
        amount,
        pricePerToken
      );
    });

    it("Should get user listings", async function () {
      const listings = await marketplace.getUserListings(seller.address);
      expect(listings.length).to.equal(1);
      expect(listings[0]).to.equal(0);
    });

    it("Should get active listings", async function () {
      const activeListings = await marketplace.getActiveListings();
      expect(activeListings.length).to.equal(1);
    });
  });
});
