// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "./FractionToken.sol";

contract FractionalVault is IERC721Receiver, ReentrancyGuard {
    address public nftContract;
    uint256 public tokenId;
    address public owner;
    FractionToken public fractionToken;
    uint256 public totalSupply;
    bool public isFractionalized;
    bool public isRedeeming;
    
    // Platform fee (in basis points, e.g., 250 = 2.5%)
    uint256 public constant FEE_BPS = 250;
    address public platformTreasury;

    event Fractionalized(address indexed fractionToken, uint256 totalSupply);
    event FractionTokenCreated(address tokenAddress, address recipient, uint256 amount);
    event RedeemStarted(address indexed user, uint256 amount);
    event RedeemCompleted(address indexed user, address indexed nftContract, uint256 tokenId);
    event FeeCollected(uint256 amount);

    constructor(
        address _nftContract, 
        uint256 _tokenId, 
        uint256 _totalSupply, 
        address _owner,
        address _platformTreasury
    ) {
        require(_nftContract != address(0), "Invalid NFT contract");
        require(_totalSupply > 0, "Total supply must be > 0");
        require(_owner != address(0), "Invalid owner");
        require(_platformTreasury != address(0), "Invalid treasury");
        
        nftContract = _nftContract;
        tokenId = _tokenId;
        owner = _owner;
        totalSupply = _totalSupply;
        platformTreasury = _platformTreasury;
    }

    function fractionalize() external nonReentrant {
        require(msg.sender == owner, "Only owner");
        require(!isFractionalized, "Already fractionalized");
        require(IERC721(nftContract).ownerOf(tokenId) == owner, "Owner doesn't own NFT");
        require(
            IERC721(nftContract).getApproved(tokenId) == address(this) ||
            IERC721(nftContract).isApprovedForAll(owner, address(this)),
            "Vault not approved"
        );
        
        // Deploy fraction token with dynamic name/symbol - minted to vault initially
        string memory name = string(abi.encodePacked("Fractional ", tokenId));
        string memory symbol = string(abi.encodePacked("FRAC", tokenId));
        fractionToken = new FractionToken(totalSupply, name, symbol, address(this));
        
        // Transfer NFT to vault
        IERC721(nftContract).safeTransferFrom(owner, address(this), tokenId);
        
        isFractionalized = true;
        emit Fractionalized(address(fractionToken), totalSupply);
    }
    
    /// @notice Claim fraction tokens to vault owner
    function claimFractions() external {
        require(msg.sender == owner, "Only owner");
        require(isFractionalized, "Not fractionalized");
        
        uint256 vaultBalance = IERC20(address(fractionToken)).balanceOf(address(this));
        require(vaultBalance > 0, "No fractions in vault");
        
        IERC20(address(fractionToken)).transfer(owner, vaultBalance);
    }

    function initiateRedeem(uint256 amount) external nonReentrant {
        require(isFractionalized, "Not fractionalized");
        require(fractionToken.balanceOf(msg.sender) >= amount, "Not enough tokens");
        
        // Burn the fraction tokens
        fractionToken.burn(msg.sender, amount);
        
        emit RedeemStarted(msg.sender, amount);
        
        // If all fractions are burned, transfer NFT
        if (fractionToken.totalSupply() == 0) {
            _completeRedeem(msg.sender);
        }
    }
    
    function _completeRedeem(address recipient) internal {
        require(!isRedeeming, "Redemption in progress");
        isRedeeming = true;
        
        // Transfer NFT to redeemer
        IERC721(nftContract).safeTransferFrom(address(this), recipient, tokenId);
        
        isRedeeming = false;
        emit RedeemCompleted(recipient, nftContract, tokenId);
    }
    
    // Allow partial redemption with fee
    function redeemWithFee(uint256 amount) external nonReentrant returns (uint256) {
        require(isFractionalized, "Not fractionalized");
        require(fractionToken.balanceOf(msg.sender) >= amount, "Not enough tokens");
        
        uint256 fee = (amount * FEE_BPS) / 10000;
        uint256 amountAfterFee = amount - fee;
        
        // Burn tokens after fee
        fractionToken.burn(msg.sender, amountAfterFee);
        
        // Transfer fee to platform (if fee tokens exist)
        if (fee > 0) {
            fractionToken.transfer(msg.sender, fee); // Keep fee in circulation for now
            emit FeeCollected(fee);
        }
        
        return amountAfterFee;
    }

    function onERC721Received(
        address operator,
        address from,
        uint256 _tokenId,
        bytes calldata data
    ) external pure override returns (bytes4) {
        return this.onERC721Received.selector;
    }
    
    // Emergency functions
    function rescueTokens(address tokenAddress, uint256 amount) external {
        require(msg.sender == owner, "Only owner");
        require(!isFractionalized, "Cannot rescue after fractionalization");
        IERC721(nftContract).safeTransferFrom(address(this), owner, tokenId);
    }
}