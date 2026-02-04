import axios from 'axios';
import { API_BASE_URL } from '@/config/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

function getPayload<T>(response: { data?: { success?: boolean; data?: T } }): T | undefined {
  const body = response.data;
  if (body && typeof body === 'object' && 'data' in body && 'success' in body) {
    return (body as { data: T }).data;
  }
  return body as T | undefined;
}

export const vaultService = {
  getBalance: async (userAddress: string, tokenAddress: string) => {
    try {
      const response = await api.get(
        `/api/vault/balance/${userAddress}/${tokenAddress}`
      );
      return { success: true, data: getPayload(response) ?? response.data };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } }; message?: string };
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Request failed',
      };
    }
  },

  getTotalDeposits: async (tokenAddress: string) => {
    try {
      const response = await api.get(`/api/vault/total/${tokenAddress}`);
      return { success: true, data: getPayload(response) ?? response.data };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } }; message?: string };
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Request failed',
      };
    }
  },

  getStatus: async () => {
    try {
      const response = await api.get('/api/vault/status');
      return { success: true, data: getPayload(response) ?? response.data };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } }; message?: string };
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Request failed',
      };
    }
  },

  estimateDeposit: async (tokenAddress: string, amount: string) => {
    try {
      const response = await api.post('/api/vault/estimate-deposit', {
        tokenAddress,
        amount,
      });
      return { success: true, data: getPayload(response) ?? response.data };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } }; message?: string };
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Request failed',
      };
    }
  },

  estimateWithdraw: async (tokenAddress: string, amount: string) => {
    try {
      const response = await api.post('/api/vault/estimate-withdraw', {
        tokenAddress,
        amount,
      });
      return { success: true, data: getPayload(response) ?? response.data };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } }; message?: string };
      return {
        success: false,
        error: err.response?.data?.error || err.message || 'Request failed',
      };
    }
  },
};
