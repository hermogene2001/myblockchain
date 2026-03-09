// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract FractionToken is ERC20 {
    address private _owner;
    
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    
    modifier onlyOwner() {
        require(msg.sender == _owner, "Not owner");
        _;
    }
    
    constructor(
        uint256 totalSupply, 
        string memory name, 
        string memory symbol,
        address initialHolder
    ) ERC20(name, symbol) {
        _owner = initialHolder;
        _mint(initialHolder, totalSupply);
    }
    
    function owner() public view returns (address) {
        return _owner;
    }
    
    function transferOwnership(address newOwner) public onlyOwner {
        require(newOwner != address(0), "Invalid address");
        emit OwnershipTransferred(_owner, newOwner);
        _owner = newOwner;
    }

    function burn(address account, uint256 amount) public {
        require(msg.sender == account || msg.sender == owner(), "Not authorized");
        _burn(account, amount);
    }
    
    // Allow minting for rewards/incentives (optional)
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
}