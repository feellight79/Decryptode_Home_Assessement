'use client';

import { useState, useCallback } from 'react';
import { ethers } from 'ethers';
import { getSigner, getVaultContract } from '@/lib/contract';
import type { TxStatus } from '@/types/vault';

export function useVaultTransaction(onSuccess?: () => Promise<void>) {
  const [txStatus, setTxStatus] = useState<TxStatus>('idle');
  const [txError, setTxError] = useState<string | null>(null);

  const execute = useCallback(
    async (
      operation: 'deposit' | 'withdraw',
      tokenAddress: string,
      amount: string
    ) => {
      setTxError(null);
      setTxStatus('pending');
      try {
        const signer = await getSigner();
        const contract = getVaultContract(signer);
        const amountWei = ethers.parseEther(amount);
        const tx =
          operation === 'deposit'
            ? await contract.deposit(tokenAddress, amountWei)
            : await contract.withdraw(tokenAddress, amountWei);
        await tx.wait();
        setTxStatus('confirmed');
        await onSuccess?.();
      } catch (err: unknown) {
        setTxError(err instanceof Error ? err.message : 'Transaction failed');
        setTxStatus('failed');
      }
    },
    [onSuccess]
  );

  const reset = useCallback(() => {
    setTxStatus('idle');
    setTxError(null);
  }, []);

  return { txStatus, txError, execute, reset };
}
