'use client';

import React, { createContext, useState, useContext, useCallback } from 'react';
import { vaultService } from '@/services/api';
import type {
  VaultBalance,
  VaultTotalDeposits,
  VaultStatus,
  GasEstimate,
} from '@/types/vault';

interface VaultContextType {
  balance: VaultBalance | null;
  totalDeposits: VaultTotalDeposits | null;
  status: VaultStatus | null;
  loading: boolean;
  error: string | null;
  fetchBalance: (userAddress: string, tokenAddress: string) => Promise<void>;
  fetchTotalDeposits: (tokenAddress: string) => Promise<void>;
  fetchStatus: () => Promise<void>;
  estimateDeposit: (tokenAddress: string, amount: string) => Promise<GasEstimate | null>;
  estimateWithdraw: (tokenAddress: string, amount: string) => Promise<GasEstimate | null>;
}

const VaultContext = createContext<VaultContextType | undefined>(undefined);

export const useVault = () => {
  const context = useContext(VaultContext);
  if (!context) {
    throw new Error('useVault must be used within a VaultProvider');
  }
  return context;
};

export const VaultProvider = ({ children }: { children: React.ReactNode }) => {
  const [balance, setBalance] = useState<VaultBalance | null>(null);
  const [totalDeposits, setTotalDeposits] = useState<VaultTotalDeposits | null>(null);
  const [status, setStatus] = useState<VaultStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBalance = useCallback(async (userAddress: string, tokenAddress: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await vaultService.getBalance(userAddress, tokenAddress);
      if (result.success && result.data) {
        setBalance(result.data as VaultBalance);
      } else {
        setError(result.error ?? 'Failed to fetch balance');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch balance');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTotalDeposits = useCallback(async (tokenAddress: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await vaultService.getTotalDeposits(tokenAddress);
      if (result.success && result.data) {
        setTotalDeposits(result.data as VaultTotalDeposits);
      } else {
        setError(result.error ?? 'Failed to fetch total deposits');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch total deposits');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await vaultService.getStatus();
      if (result.success && result.data) {
        setStatus(result.data as VaultStatus);
      } else {
        setError(result.error ?? 'Failed to fetch status');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch status');
    } finally {
      setLoading(false);
    }
  }, []);

  const estimateDeposit = useCallback(async (tokenAddress: string, amount: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await vaultService.estimateDeposit(tokenAddress, amount);
      if (result.success && result.data) {
        return result.data as GasEstimate;
      }
      setError(result.error ?? 'Failed to estimate gas');
      return null;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to estimate gas');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const estimateWithdraw = useCallback(async (tokenAddress: string, amount: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await vaultService.estimateWithdraw(tokenAddress, amount);
      if (result.success && result.data) {
        return result.data as GasEstimate;
      }
      setError(result.error ?? 'Failed to estimate gas');
      return null;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to estimate gas');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const value: VaultContextType = {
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
  };

  return (
    <VaultContext.Provider value={value}>
      {children}
    </VaultContext.Provider>
  );
};
