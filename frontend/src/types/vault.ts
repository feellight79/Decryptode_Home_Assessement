export interface VaultBalance {
  userAddress: string;
  tokenAddress: string;
  balance: string;
  balanceFormatted: string;
}

export interface VaultTotalDeposits {
  tokenAddress: string;
  total: string;
  totalFormatted: string;
}

export interface VaultStatus {
  paused: boolean;
}

export interface GasEstimate {
  tokenAddress: string;
  amount: string;
  gasEstimate: string;
}

export type TxStatus = 'idle' | 'pending' | 'confirmed' | 'failed';
