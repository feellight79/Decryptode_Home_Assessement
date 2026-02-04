import express from 'express';
import {
  getBalance,
  getTotalDeposits,
  getStatus,
  estimateDeposit,
  estimateWithdraw,
} from '../controllers/vaultController.js';

const router = express.Router();

router.get('/balance/:userAddress/:tokenAddress', getBalance);
router.get('/total/:tokenAddress', getTotalDeposits);
router.get('/status', getStatus);
router.post('/estimate-deposit', estimateDeposit);
router.post('/estimate-withdraw', estimateWithdraw);

export const vaultRoutes = router;

