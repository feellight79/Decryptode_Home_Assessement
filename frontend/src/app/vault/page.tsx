'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '@/context/WalletContext';
import { useVault } from '@/context/VaultContext';
import { useVaultTransaction } from '@/hooks/useVaultTransaction';
import { CONTRACT_ADDRESS } from '@/config/api';
import styles from './page.module.css';

export default function VaultPage() {
  const router = useRouter();
  const { address, isConnected } = useWallet();
  const {
    balance,
    totalDeposits,
    status,
    loading,
    error,
    fetchBalance,
    fetchTotalDeposits,
    fetchStatus,
    estimateDeposit,
    estimateWithdraw,
  } = useVault();

  const [tokenAddress, setTokenAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [operation, setOperation] = useState<'deposit' | 'withdraw'>('deposit');

  const refreshAfterTx = useCallback(async () => {
    if (address && tokenAddress) {
      await Promise.all([
        fetchBalance(address, tokenAddress),
        fetchTotalDeposits(tokenAddress),
      ]);
    }
  }, [address, tokenAddress, fetchBalance, fetchTotalDeposits]);

  const { txStatus, txError, execute, reset } = useVaultTransaction(refreshAfterTx);

  useEffect(() => {
    if (!isConnected) {
      router.push('/');
      return;
    }
    fetchStatus();
  }, [isConnected, router, fetchStatus]);

  useEffect(() => {
    if (txStatus === 'confirmed') {
      const timer = setTimeout(() => {
        reset();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [txStatus, reset]);

  const handleFetchBalance = useCallback(async () => {
    if (!address || !tokenAddress) {
      alert('Please enter token address');
      return;
    }
    await fetchBalance(address, tokenAddress);
  }, [address, tokenAddress, fetchBalance]);

  const handleFetchTotal = useCallback(async () => {
    if (!tokenAddress) {
      alert('Please enter token address');
      return;
    }
    await fetchTotalDeposits(tokenAddress);
  }, [tokenAddress, fetchTotalDeposits]);

  const handleEstimateGas = useCallback(async () => {
    if (!tokenAddress || !amount) {
      alert('Please enter token address and amount');
      return;
    }
    try {
      const result =
        operation === 'deposit'
          ? await estimateDeposit(tokenAddress, amount)
          : await estimateWithdraw(tokenAddress, amount);
      if (result) {
        alert(`Estimated gas: ${result.gasEstimate ?? 'N/A'}`);
      }
    } catch (err) {
      alert(`Failed to estimate gas: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  }, [tokenAddress, amount, operation, estimateDeposit, estimateWithdraw]);

  const handleExecuteTransaction = useCallback(async () => {
    if (!tokenAddress.trim() || !amount.trim() || !address) {
      alert('Please enter token address and amount');
      return;
    }
    if (isNaN(Number(amount)) || Number(amount) <= 0) {
      alert('Please enter a valid positive number for amount');
      return;
    }
    if (!CONTRACT_ADDRESS) {
      alert('Contract address not configured. Set NEXT_PUBLIC_CONTRACT_ADDRESS in .env.local');
      return;
    }
    try {
      await execute(operation, tokenAddress.trim(), amount.trim());
    } catch {
      // Error surfaced by useVaultTransaction
    }
  }, [tokenAddress, amount, address, operation, execute]);

  if (!isConnected) {
    return null;
  }

  const isTxPending = txStatus === 'pending';

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <h1 className={styles.title}>Vault Operations</h1>

        <div className={styles.infoSection}>
          <p className={styles.label}>Connected Address:</p>
          <p className={styles.value}>{address}</p>
        </div>

        {status && (
          <div className={styles.infoSection}>
            <p className={styles.label}>Contract Status:</p>
            <p className={`${styles.value} ${status.paused ? styles.error : ''}`}>
              {status.paused ? 'Paused' : 'Active'}
            </p>
          </div>
        )}

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Token Configuration</h2>
          <input
            className={styles.input}
            type="text"
            placeholder="Token Address (0x...)"
            value={tokenAddress}
            onChange={(e) => setTokenAddress(e.target.value)}
          />
          <div className={styles.buttonRow}>
            <button
              className={styles.secondaryButton}
              onClick={handleFetchBalance}
              disabled={loading}
            >
              Get Balance
            </button>
            <button
              className={styles.secondaryButton}
              onClick={handleFetchTotal}
              disabled={loading}
            >
              Get Total
            </button>
          </div>
        </div>

        {balance && (
          <div className={styles.infoSection}>
            <p className={styles.label}>Your Balance:</p>
            <p className={styles.value}>
              {balance.balanceFormatted ?? balance.balance ?? '0'}
            </p>
          </div>
        )}

        {totalDeposits && (
          <div className={styles.infoSection}>
            <p className={styles.label}>Total Deposits:</p>
            <p className={styles.value}>
              {totalDeposits.totalFormatted ?? totalDeposits.total ?? '0'}
            </p>
          </div>
        )}

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Vault Operations</h2>
          <div className={styles.tabContainer}>
            <button
              className={`${styles.tab} ${operation === 'deposit' ? styles.tabActive : ''}`}
              onClick={() => setOperation('deposit')}
            >
              Deposit
            </button>
            <button
              className={`${styles.tab} ${operation === 'withdraw' ? styles.tabActive : ''}`}
              onClick={() => setOperation('withdraw')}
            >
              Withdraw
            </button>
          </div>

          <input
            className={styles.input}
            type="text"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <div className={styles.buttonRow}>
            <button
              className={styles.primaryButton}
              onClick={handleEstimateGas}
              disabled={loading || isTxPending}
            >
              Estimate Gas
            </button>
            <button
              className={styles.primaryButton}
              onClick={handleExecuteTransaction}
              disabled={loading || isTxPending || status?.paused}
            >
              {isTxPending
                ? 'Confirm in MetaMask...'
                : operation === 'deposit'
                  ? 'Deposit'
                  : 'Withdraw'}
            </button>
          </div>

          {txStatus === 'pending' && (
            <div className={styles.loadingContainer}>
              <p>Transaction pending... Confirm in MetaMask.</p>
            </div>
          )}
          {txStatus === 'confirmed' && (
            <div className={styles.successMessage}>
              <p>Transaction confirmed!</p>
            </div>
          )}
          {txError && (
            <div className={styles.errorContainer}>
              <p className={styles.errorText}>Transaction error: {txError}</p>
            </div>
          )}
        </div>

        {loading && !isTxPending && (
          <div className={styles.loadingContainer}>
            <p>Loading...</p>
          </div>
        )}

        {error && (
          <div className={styles.errorContainer}>
            <p className={styles.errorText}>Error: {error}</p>
          </div>
        )}
      </div>
    </main>
  );
}
