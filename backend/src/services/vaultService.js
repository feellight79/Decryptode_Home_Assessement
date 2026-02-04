import { ethers } from 'ethers';
import { getContract, getProvider } from '../config/blockchain.js';

const CONTRACT_NOT_INITIALIZED = 'Contract not initialized. Please check your configuration.';
const INVALID_ADDRESS = 'Invalid address format';
const INVALID_TOKEN_ADDRESS = 'Invalid token address format';

class VaultService {
  constructor() {
    this.contract = null;
    this.contractVerified = false;
    this.initializeContract();
  }

  async _verifyContractExists() {
    if (this.contractVerified) return true;
    
    try {
      const contractAddress = process.env.CONTRACT_ADDRESS;
      if (!contractAddress) return false;
      
      const provider = getProvider();
      const code = await provider.getCode(contractAddress);
      
      if (!code || code === '0x' || code === '0x0') {
        console.error(`\n❌ No contract code found at ${contractAddress}`);
        console.error('Contract is not deployed at this address.');
        return false;
      }
      
      this.contractVerified = true;
      return true;
    } catch (error) {
      console.error('Error verifying contract:', error.message);
      return false;
    }
  }

  initializeContract() {
    try {
      this.contract = getContract();
    } catch (error) {
      console.error('Failed to initialize contract:', error);
    }
  }

  _ensureContract() {
    if (!this.contract) {
      return { success: false, error: CONTRACT_NOT_INITIALIZED };
    }
    return null;
  }

  _handleContractError(error) {
    if (error.code === 'BAD_DATA' && error.value === '0x') {
      return {
        success: false,
        error: `No contract found at address ${process.env.CONTRACT_ADDRESS}. Please deploy the contract first.`,
      };
    }
    
    if (error.message?.includes('could not decode')) {
      return {
        success: false,
        error: `Contract call failed. The contract may not exist at ${process.env.CONTRACT_ADDRESS} or ABI mismatch.`,
      };
    }
    
    return {
      success: false,
      error: error.message || 'Contract operation failed',
    };
  }

  _validateTokenAddress(tokenAddress) {
    if (!ethers.isAddress(tokenAddress)) {
      return { success: false, error: INVALID_TOKEN_ADDRESS };
    }
    return null;
  }

  _validateAddresses(userAddress, tokenAddress) {
    if (!ethers.isAddress(userAddress) || !ethers.isAddress(tokenAddress)) {
      return { success: false, error: INVALID_ADDRESS };
    }
    return null;
  }

  async getBalance(userAddress, tokenAddress) {
    try {
      const err = this._ensureContract() ?? this._validateAddresses(userAddress, tokenAddress);
      if (err) return err;

      const balance = await this.contract.balanceOf(userAddress, tokenAddress);
      const balanceFormatted = ethers.formatEther(balance);

      return {
        success: true,
        data: {
          userAddress,
          tokenAddress,
          balance: balance.toString(),
          balanceFormatted,
        },
      };
    } catch (error) {
      return this._handleContractError(error);
    }
  }

  async getTotalDeposits(tokenAddress) {
    try {
      const err = this._ensureContract() ?? this._validateTokenAddress(tokenAddress);
      if (err) return err;

      const total = await this.contract.totalDeposits(tokenAddress);
      const totalFormatted = ethers.formatEther(total);

      return {
        success: true,
        data: {
          tokenAddress,
          total: total.toString(),
          totalFormatted,
        },
      };
    } catch (error) {
      return this._handleContractError(error);
    }
  }

  async getStatus() {
    try {
      const err = this._ensureContract();
      if (err) return err;

      // Verify contract exists before calling
      const exists = await this._verifyContractExists();
      if (!exists) {
        return {
          success: false,
          error: `No contract found at ${process.env.CONTRACT_ADDRESS}. Please deploy the contract first.`,
        };
      }

      const paused = await this.contract.paused();
      return { success: true, data: { paused } };
    } catch (error) {
      return this._handleContractError(error);
    }
  }

  async estimateDeposit(tokenAddress, amount) {
    try {
      const err = this._ensureContract() ?? this._validateTokenAddress(tokenAddress);
      if (err) return err;

      const amountWei = ethers.parseEther(amount);
      const gasEstimate = await this.contract.deposit.estimateGas(tokenAddress, amountWei);

      return {
        success: true,
        data: {
          tokenAddress,
          amount,
          gasEstimate: gasEstimate.toString(),
        },
      };
    } catch (error) {
      return this._handleContractError(error);
    }
  }

  async estimateWithdraw(tokenAddress, amount) {
    try {
      const err = this._ensureContract() ?? this._validateTokenAddress(tokenAddress);
      if (err) return err;

      const amountWei = ethers.parseEther(amount);
      const gasEstimate = await this.contract.withdraw.estimateGas(tokenAddress, amountWei);

      return {
        success: true,
        data: {
          tokenAddress,
          amount,
          gasEstimate: gasEstimate.toString(),
        },
      };
    } catch (error) {
      return this._handleContractError(error);
    }
  }
}

export { VaultService };