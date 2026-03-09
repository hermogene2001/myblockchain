// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/utils/introspection/ERC165Checker.sol";
import "./FractionalVault.sol";

contract VaultFactory {
    using ERC165Checker for address;
    
    mapping(address => bool) public vaults;
    mapping(uint256 => bool) public nftVaultExists; // Prevent duplicate vaults for same NFT
    address public platformTreasury;
    uint256 public vaultCreationFee;
    
    event VaultCreated(
        address indexed vault, 
        address indexed nftContract, 
        uint256 tokenId,
        address indexed creator
    );
    event PlatformTreasuryUpdated(address oldTreasury, address newTreasury);
    event CreationFeeUpdated(uint256 oldFee, uint256 newFee);

    constructor(address _platformTreasury, uint256 _creationFee) {
        require(_platformTreasury != address(0), "Invalid treasury");
        platformTreasury = _platformTreasury;
        vaultCreationFee = _creationFee;
    }

    function createVault(
        address nftContract, 
        uint256 tokenId, 
        uint256 totalSupply
    ) external payable returns (address) {
        // Validate NFT contract supports ERC721
        require(nftContract.supportsInterface(type(IERC721).interfaceId), "Not ERC721");
        
        // Prevent duplicate vaults
        uint256 nftKey = _getNFTKey(nftContract, tokenId);
        require(!nftVaultExists[nftKey], "Vault already exists for this NFT");
        
        // Check fee payment
        require(msg.value >= vaultCreationFee, "Insufficient fee");
        
        // Create new vault
        FractionalVault vault = new FractionalVault(
            nftContract,
            tokenId,
            totalSupply,
            msg.sender,
            platformTreasury
        );
        
        vaults[address(vault)] = true;
        nftVaultExists[nftKey] = true;
        
        emit VaultCreated(address(vault), nftContract, tokenId, msg.sender);
        
        return address(vault);
    }
    
    function getVaultKey(address _nftContract, uint256 _tokenId) external pure returns (uint256) {
        return _getNFTKey(_nftContract, _tokenId);
    }
    
    function _getNFTKey(address _nftContract, uint256 _tokenId) internal pure returns (uint256) {
        return uint256(keccak256(abi.encodePacked(_nftContract, _tokenId)));
    }
    
    // Admin functions
    function updatePlatformTreasury(address _newTreasury) external {
        require(msg.sender == platformTreasury, "Only treasury can update");
        address oldTreasury = platformTreasury;
        platformTreasury = _newTreasury;
        emit PlatformTreasuryUpdated(oldTreasury, _newTreasury);
    }
    
    function updateCreationFee(uint256 _newFee) external {
        require(msg.sender == platformTreasury, "Only treasury can update");
        uint256 oldFee = vaultCreationFee;
        vaultCreationFee = _newFee;
        emit CreationFeeUpdated(oldFee, _newFee);
    }
    
    // Withdraw collected fees
    function withdrawFees() external {
        require(msg.sender == platformTreasury, "Only treasury can withdraw");
        payable(platformTreasury).transfer(address(this).balance);
    }
}