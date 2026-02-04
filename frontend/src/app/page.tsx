'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '@/context/WalletContext';
import { useVault } from '@/context/VaultContext';
import styles from './page.module.css';

export default function Home() {
  const router = useRouter();
  const { address, isConnected, connectWallet, disconnectWallet } = useWallet();
  const { fetchStatus } = useVault();

  useEffect(() => {
    if (isConnected) {
      fetchStatus();
    }
  }, [isConnected, fetchStatus]);

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <h1 className={styles.title}>TokenVault</h1>
        <p className={styles.subtitle}>Manage your tokens securely</p>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Wallet Status</h2>
          {isConnected ? (
            <div className={styles.connectedBox}>
              <p className={styles.connectedText}>✓ Connected</p>
              <p className={styles.addressText}>{address}</p>
              <button
                className={styles.button}
                onClick={disconnectWallet}
              >
                Disconnect
              </button>
            </div>
          ) : (
            <button
              className={styles.button}
              onClick={connectWallet}
            >
              Connect Wallet
            </button>
          )}
        </div>

        {isConnected && (
          <button
            className={styles.button}
            onClick={() => router.push('/vault')}
          >
            Go to Vault Operations
          </button>
        )}

        {!isConnected && (
          <div className={styles.infoBox}>
            <h3 className={styles.infoTitle}>Setup:</h3>
            <ul className={styles.infoList}>
              <li>Set API URL and contract address in <code>src/config/api.ts</code> or <code>.env.local</code></li>
              <li>Install MetaMask (or another Ethereum wallet)</li>
              <li>Connect wallet and go to Vault Operations</li>
            </ul>
          </div>
        )}
      </div>
    </main>
  );
}
