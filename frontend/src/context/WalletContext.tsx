'use client';

import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';

interface WalletContextType {
  address: string | null;
  isConnected: boolean;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};

function getEthereum(): Window['ethereum'] {
  if (typeof window === 'undefined') return undefined;
  return window.ethereum;
}

export const WalletProvider = ({ children }: { children: React.ReactNode }) => {
  const [address, setAddress] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const ethereum = getEthereum();
    if (!ethereum) return;
    ethereum
      .request({ method: 'eth_accounts' })
      .then((accounts: unknown) => {
        const list = Array.isArray(accounts) ? accounts : [];
        if (list.length > 0 && typeof list[0] === 'string') {
          setAddress(list[0]);
          setIsConnected(true);
        }
      })
      .catch(() => {
        // Ignore; user may have rejected
      });
  }, []);

  const connectWallet = useCallback(async () => {
    const ethereum = getEthereum();
    if (!ethereum) {
      throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
    }
    try {
      const accounts = await ethereum.request({ method: 'eth_requestAccounts' });
      const list = Array.isArray(accounts) ? accounts : [];
      if (list.length > 0 && typeof list[0] === 'string') {
        setAddress(list[0]);
        setIsConnected(true);
      }
    } catch (error) {
      console.error('Failed to connect wallet:', error);
      throw error;
    }
  }, []);

  const disconnectWallet = useCallback(() => {
    setAddress(null);
    setIsConnected(false);
  }, []);

  const value: WalletContextType = {
    address,
    isConnected,
    connectWallet,
    disconnectWallet,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
};
