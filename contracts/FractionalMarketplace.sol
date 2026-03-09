// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/structs/EnumerableSet.sol";

contract FractionalMarketplace is ReentrancyGuard {
    using EnumerableSet for EnumerableSet.UintSet;
    
    struct Listing {
        uint256 id;
        address vault;          // FractionalVault address
        address fractionToken;  // ERC20 fraction token
        address seller;
        uint256 amount;
        uint256 pricePerToken;  // Price per fraction in ETH
        bool active;
    }
    
    mapping(uint256 => Listing) public listings;
    mapping(address => EnumerableSet.UintSet) private userToListings;
    uint256 private nextListingId;
    
    uint256 public platformFeeBps = 250; // 2.5% fee
    address public platformTreasury;
    
    event ListingCreated(
        uint256 indexed listingId,
        address indexed vault,
        address indexed seller,
        uint256 amount,
        uint256 pricePerToken
    );
    event ListingCancelled(uint256 indexed listingId);
    event ListingFilled(
        uint256 indexed listingId,
        address indexed buyer,
        uint256 amount,
        uint256 totalCost
    );
    event PlatformFeeUpdated(uint256 oldFee, uint256 newFee);
    
    constructor(address _platformTreasury) {
        require(_platformTreasury != address(0), "Invalid treasury");
        platformTreasury = _platformTreasury;
    }
    
    function createListing(
        address _vault,
        address _fractionToken,
        uint256 _amount,
        uint256 _pricePerToken
    ) external nonReentrant returns (uint256) {
        require(_amount > 0, "Amount must be > 0");
        require(_pricePerToken > 0, "Price must be > 0");
        require(IERC20(_fractionToken).balanceOf(msg.sender) >= _amount, "Insufficient balance");
        require(IERC20(_fractionToken).allowance(msg.sender, address(this)) >= _amount, "Insufficient allowance");
        
        uint256 listingId = nextListingId++;
        listings[listingId] = Listing({
            id: listingId,
            vault: _vault,
            fractionToken: _fractionToken,
            seller: msg.sender,
            amount: _amount,
            pricePerToken: _pricePerToken,
            active: true
        });
        
        userToListings[msg.sender].add(listingId);
        
        // Transfer tokens to marketplace escrow
        IERC20(_fractionToken).transferFrom(msg.sender, address(this), _amount);
        
        emit ListingCreated(listingId, _vault, msg.sender, _amount, _pricePerToken);
        return listingId;
    }
    
    function cancelListing(uint256 _listingId) external nonReentrant {
        require(listings[_listingId].seller == msg.sender, "Not your listing");
        require(listings[_listingId].active, "Listing not active");
        
        Listing storage listing = listings[_listingId];
        listing.active = false;
        
        // Return tokens to seller
        IERC20(listing.fractionToken).transfer(listing.seller, listing.amount);
        
        userToListings[msg.sender].remove(_listingId);
        emit ListingCancelled(_listingId);
    }
    
    function buyFractions(uint256 _listingId, uint256 _amount) external payable nonReentrant {
        require(listings[_listingId].active, "Listing not active");
        require(_amount > 0 && _amount <= listings[_listingId].amount, "Invalid amount");
        
        Listing storage listing = listings[_listingId];
        uint256 totalCost = _amount * listing.pricePerToken;
        require(msg.value >= totalCost, "Insufficient payment");
        
        // Calculate platform fee
        uint256 platformFee = (totalCost * platformFeeBps) / 10000;
        uint256 sellerProceeds = totalCost - platformFee;
        
        // Update listing
        listing.amount -= _amount;
        if (listing.amount == 0) {
            listing.active = false;
            userToListings[listing.seller].remove(_listingId);
        }
        
        // Transfer fees to platform
        payable(platformTreasury).transfer(platformFee);
        
        // Transfer proceeds to seller
        payable(listing.seller).transfer(sellerProceeds);
        
        // Transfer fraction tokens to buyer
        IERC20(listing.fractionToken).transfer(msg.sender, _amount);
        
        // Refund excess ETH
        if (msg.value > totalCost) {
            payable(msg.sender).transfer(msg.value - totalCost);
        }
        
        emit ListingFilled(_listingId, msg.sender, _amount, totalCost);
    }
    
    function getUserListings(address _user) external view returns (uint256[] memory) {
        uint256 count = userToListings[_user].length();
        uint256[] memory result = new uint256[](count);
        for (uint256 i = 0; i < count; i++) {
            result[i] = userToListings[_user].at(i);
        }
        return result;
    }
    
    function getActiveListings() external view returns (uint256[] memory) {
        uint256[] memory allIds = new uint256[](nextListingId);
        uint256 activeCount = 0;
        
        for (uint256 i = 0; i < nextListingId; i++) {
            if (listings[i].active) {
                activeCount++;
            }
        }
        
        uint256[] memory activeIds = new uint256[](activeCount);
        uint256 index = 0;
        for (uint256 i = 0; i < nextListingId; i++) {
            if (listings[i].active) {
                activeIds[index] = i;
                index++;
            }
        }
        
        return activeIds;
    }
    
    // Admin functions
    function updatePlatformFee(uint256 _newFeeBps) external {
        require(msg.sender == platformTreasury, "Only treasury can update");
        require(_newFeeBps <= 1000, "Fee too high (max 10%)");
        uint256 oldFee = platformFeeBps;
        platformFeeBps = _newFeeBps;
        emit PlatformFeeUpdated(oldFee, _newFeeBps);
    }
    
    function emergencyWithdraw(address token) external {
        require(msg.sender == platformTreasury, "Only treasury can withdraw");
        uint256 balance = IERC20(token).balanceOf(address(this));
        IERC20(token).transfer(platformTreasury, balance);
    }
}
