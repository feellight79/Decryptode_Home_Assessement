import { ethers } from 'ethers';
import { CONTRACT_ADDRESS } from '@/config/api';

export const VAULT_ABI = [
  'function deposit(address tokenAddress, uint256 amount) external',
  'function withdraw(address tokenAddress, uint256 amount) external',
] as const;

export function getVaultContract(signer: ethers.Signer): ethers.Contract {
  if (!CONTRACT_ADDRESS) {
    throw new Error('NEXT_PUBLIC_CONTRACT_ADDRESS is not set. Configure it in .env.local');
  }
  return new ethers.Contract(CONTRACT_ADDRESS, [...VAULT_ABI], signer);
}

export async function getSigner(): Promise<ethers.Signer> {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
  }
  const provider = new ethers.BrowserProvider(window.ethereum);
  return provider.getSigner();
}
