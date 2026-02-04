// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract TokenVault is Ownable, Pausable, ReentrancyGuard {
    mapping(address => mapping(address => uint256)) private _balances;
    
    mapping(address => uint256) private _totalDeposits;

    event Deposit(address indexed user, address indexed token, uint256 amount);
    event Withdraw(address indexed user, address indexed token, uint256 amount);

    constructor() Ownable(msg.sender) {}

    function deposit(address tokenAddress, uint256 amount) 
        external 
        whenNotPaused 
        nonReentrant 
    {
        require(tokenAddress != address(0), "TokenVault: invalid token address");
        require(amount > 0, "TokenVault: amount must be greater than 0");

        IERC20 token = IERC20(tokenAddress);
        
        require(
            token.transferFrom(msg.sender, address(this), amount),
            "TokenVault: transfer failed"
        );

        _balances[msg.sender][tokenAddress] += amount;
        _totalDeposits[tokenAddress] += amount;

        emit Deposit(msg.sender, tokenAddress, amount);
    }

    function withdraw(address tokenAddress, uint256 amount) 
        external 
        whenNotPaused 
        nonReentrant 
    {
        require(tokenAddress != address(0), "TokenVault: invalid token address");
        require(amount > 0, "TokenVault: amount must be greater than 0");
        require(
            _balances[msg.sender][tokenAddress] >= amount,
            "TokenVault: insufficient balance"
        );

        _balances[msg.sender][tokenAddress] -= amount;
        _totalDeposits[tokenAddress] -= amount;

        IERC20 token = IERC20(tokenAddress);
        require(
            token.transfer(msg.sender, amount),
            "TokenVault: transfer failed"
        );

        emit Withdraw(msg.sender, tokenAddress, amount);
    }

    function balanceOf(address user, address tokenAddress) 
        external 
        view 
        returns (uint256) 
    {
        return _balances[user][tokenAddress];
    }

    function totalDeposits(address tokenAddress) 
        external 
        view 
        returns (uint256) 
    {
        return _totalDeposits[tokenAddress];
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }
}