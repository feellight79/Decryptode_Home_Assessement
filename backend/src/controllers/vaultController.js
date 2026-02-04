import { VaultService } from '../services/vaultService.js';
import { sendApiResponse, sendServerError } from '../utils/response.js';

const vaultService = new VaultService();

export const getBalance = async (req, res) => {
  try {
    const { userAddress, tokenAddress } = req.params;
    const result = await vaultService.getBalance(userAddress, tokenAddress);
    sendApiResponse(res, result);
  } catch (error) {
    sendServerError(res, error, 'Failed to get balance');
  }
};

export const getTotalDeposits = async (req, res) => {
  try {
    const { tokenAddress } = req.params;
    const result = await vaultService.getTotalDeposits(tokenAddress);
    sendApiResponse(res, result);
  } catch (error) {
    sendServerError(res, error, 'Failed to get total deposits');
  }
};

export const getStatus = async (req, res) => {
  try {
    const result = await vaultService.getStatus();
    sendApiResponse(res, result);
  } catch (error) {
    sendServerError(res, error, 'Failed to get contract status');
  }
};

export const estimateDeposit = async (req, res) => {
  try {
    const { tokenAddress, amount } = req.body;
    if (!tokenAddress || !amount) {
      res.status(400).json({
        success: false,
        error: 'tokenAddress and amount are required',
      });
      return;
    }
    const result = await vaultService.estimateDeposit(tokenAddress, amount);
    sendApiResponse(res, result);
  } catch (error) {
    sendServerError(res, error, 'Failed to estimate deposit gas');
  }
};

export const estimateWithdraw = async (req, res) => {
  try {
    const { tokenAddress, amount } = req.body;
    if (!tokenAddress || !amount) {
      res.status(400).json({
        success: false,
        error: 'tokenAddress and amount are required',
      });
      return;
    }
    const result = await vaultService.estimateWithdraw(tokenAddress, amount);
    sendApiResponse(res, result);
  } catch (error) {
    sendServerError(res, error, 'Failed to estimate withdraw gas');
  }
};
