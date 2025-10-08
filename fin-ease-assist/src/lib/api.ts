// API client utilities
import { getAuthToken } from './auth';

// ============================================================
// BACKEND INTEGRATION - ACTIVE
// ============================================================
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

// ============================================================
// BACKEND INTEGRATION - handleResponse
// ============================================================
const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'An error occurred' }));
    throw new ApiError(response.status, error.message || 'Request failed');
  }
  return response.json();
};

export const api = {
  auth: {
    register: async (data: { name: string; email: string; password: string }) => {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await handleResponse(response);
      console.log('API register - Full result:', result);
      return result;
    },
    
    login: async (data: { email: string; password: string }) => {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await handleResponse(response);
      console.log('API login - Full result:', result);
      return result;
    },
  },
  
  transactions: {
    getAll: async (params?: { page?: number; limit?: number; search?: string }) => {
      const token = getAuthToken();
      if (!token) {
        throw new Error('No authentication token found');
      }
      const queryParams = new URLSearchParams(params as any).toString();
      const response = await fetch(`${API_BASE_URL}/transactions?${queryParams}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return handleResponse(response);
    },
    
    create: async (data: any) => {
      const token = getAuthToken();
      if (!token) {
        throw new Error('No authentication token found');
      }
      const response = await fetch(`${API_BASE_URL}/transactions`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(data),
      });
      return handleResponse(response);
    },
    
    update: async (id: string, data: any) => {
      const token = getAuthToken();
      if (!token) {
        throw new Error('No authentication token found');
      }
      const response = await fetch(`${API_BASE_URL}/transactions/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(data),
      });
      return handleResponse(response);
    },
    
    delete: async (id: string) => {
      const token = getAuthToken();
      if (!token) {
        throw new Error('No authentication token found');
      }
      const response = await fetch(`${API_BASE_URL}/transactions/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      return handleResponse(response);
    },
  },
  
  analytics: {
    byCategory: async () => {
      const token = getAuthToken();
      if (!token) {
        throw new Error('No authentication token found');
      }
      const response = await fetch(`${API_BASE_URL}/analytics/category`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return handleResponse(response);
    },
    
    byDate: async (params?: { startDate?: string; endDate?: string }) => {
      const token = getAuthToken();
      if (!token) {
        throw new Error('No authentication token found');
      }
      const queryParams = new URLSearchParams(params as any).toString();
      const response = await fetch(`${API_BASE_URL}/analytics/date?${queryParams}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return handleResponse(response);
    },
  },
  
  dashboard: {
    getStats: async () => {
      const token = getAuthToken();
      console.log('Dashboard API - Token found:', !!token);
      console.log('Dashboard API - Token preview:', token ? token.substring(0, 20) + '...' : 'null');
      if (!token) {
        throw new Error('No authentication token found');
      }
      const response = await fetch(`${API_BASE_URL}/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return handleResponse(response);
    },
  },
  
  upload: {
    receipt: async (file: File) => {
      const token = getAuthToken();
      if (!token) {
        throw new Error('No authentication token found');
      }
      const formData = new FormData();
      formData.append('receipt', file);
      
      const response = await fetch(`${API_BASE_URL}/upload/receipt`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      return handleResponse(response);
    },
  },
};
