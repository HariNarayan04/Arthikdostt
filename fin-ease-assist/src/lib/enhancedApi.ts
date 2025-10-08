// Enhanced API utility for the Personal Finance Assistant

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

interface Transaction {
  _id?: string;
  userId?: string;
  amount: number;
  type: 'income' | 'expense';
  date: string;
  category: string;
  description: string;
  paymentMode?: string;
  tags?: string[];
  receiptUrl?: string;
  receiptMetadata?: {
    originalName: string;
    size: number;
    uploadedAt: Date;
    ocrData?: {
      extractedAmount: number;
      extractedDate: Date;
      extractedMerchant: string;
      confidence: number;
    };
  };
  createdAt?: string;
  updatedAt?: string;
}

interface TransactionFilters {
  page?: number;
  limit?: number;
  type?: 'income' | 'expense';
  category?: string;
  startDate?: string;
  endDate?: string;
  month?: number;
  year?: number;
  paymentMode?: string;
  tags?: string[];
}

interface DashboardStats {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  savingsRate: number;
  transactionCount: number;
  topCategories: Array<{
    category: string;
    amount: number;
    percentage: number;
  }>;
  monthlyTrend: Array<{
    month: string;
    income: number;
    expenses: number;
  }>;
}

class ApiService {
  private getAuthToken(): string | null {
    return localStorage.getItem('authToken');
  }

  private async makeRequest<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const token = this.getAuthToken();
    
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, defaultOptions);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return {
        success: true,
        data: data.data || data,
        message: data.message,
      };
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  // Authentication
  async login(email: string, password: string): Promise<ApiResponse<{ token: string; user: any }>> {
    return this.makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(userData: { 
    name: string; 
    email: string; 
    password: string; 
  }): Promise<ApiResponse<{ token: string; user: any }>> {
    return this.makeRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getProfile(): Promise<ApiResponse<any>> {
    return this.makeRequest('/auth/profile');
  }

  // Transactions
  async getTransactions(filters: TransactionFilters = {}): Promise<ApiResponse<{
    transactions: Transaction[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalItems: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }>> {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          value.forEach(v => queryParams.append(key, v.toString()));
        } else {
          queryParams.append(key, value.toString());
        }
      }
    });

    return this.makeRequest(`/transactions?${queryParams.toString()}`);
  }

  async createTransaction(transactionData: FormData | Transaction): Promise<ApiResponse<Transaction>> {
    const isFormData = transactionData instanceof FormData;
    
    return this.makeRequest('/transactions', {
      method: 'POST',
      body: isFormData ? transactionData : JSON.stringify(transactionData),
      headers: isFormData ? {} : { 'Content-Type': 'application/json' },
    });
  }

  async updateTransaction(id: string, transactionData: Partial<Transaction>): Promise<ApiResponse<Transaction>> {
    return this.makeRequest(`/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transactionData),
    });
  }

  async deleteTransaction(id: string): Promise<ApiResponse<void>> {
    return this.makeRequest(`/transactions/${id}`, {
      method: 'DELETE',
    });
  }

  async bulkCreateTransactions(transactions: Transaction[]): Promise<ApiResponse<Transaction[]>> {
    return this.makeRequest('/transactions/bulk', {
      method: 'POST',
      body: JSON.stringify({ transactions }),
    });
  }

  // Analytics & Statistics
  async getDashboardStats(filters: { 
    startDate?: string; 
    endDate?: string; 
    period?: string; 
  } = {}): Promise<ApiResponse<DashboardStats>> {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value) queryParams.append(key, value);
    });

    return this.makeRequest(`/transactions/statistics?${queryParams.toString()}`);
  }

  async getCategoryStats(filters: { 
    type?: 'income' | 'expense'; 
    startDate?: string; 
    endDate?: string; 
  } = {}): Promise<ApiResponse<Array<{
    category: string;
    amount: number;
    count: number;
    percentage: number;
  }>>> {
    const queryParams = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value) queryParams.append(key, value);
    });

    return this.makeRequest(`/transactions/category-stats?${queryParams.toString()}`);
  }

  async getMonthlyTrend(months: number = 6): Promise<ApiResponse<Array<{
    month: string;
    year: number;
    income: number;
    expenses: number;
    balance: number;
  }>>> {
    return this.makeRequest(`/transactions/monthly-trend?months=${months}`);
  }

  // OCR & Receipt Processing
  async processReceipt(file: File): Promise<ApiResponse<{
    extractedData: {
      amount: number;
      date: string;
      merchant: string;
      category: string;
      confidence: number;
    };
    receiptUrl: string;
  }>> {
    const formData = new FormData();
    formData.append('receipt', file);

    return this.makeRequest('/receipts/process', {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set Content-Type for FormData
    });
  }

  async uploadReceipt(file: File): Promise<ApiResponse<{ receiptUrl: string }>> {
    const formData = new FormData();
    formData.append('receipt', file);

    return this.makeRequest('/receipts/upload', {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set Content-Type for FormData
    });
  }

  // Categories
  async getCategories(type?: 'income' | 'expense'): Promise<ApiResponse<string[]>> {
    const queryParams = type ? `?type=${type}` : '';
    return this.makeRequest(`/categories${queryParams}`);
  }

  // Tags
  async getTags(userId?: string): Promise<ApiResponse<Array<{ tag: string; count: number }>>> {
    const queryParams = userId ? `?userId=${userId}` : '';
    return this.makeRequest(`/tags${queryParams}`);
  }

  // Export/Import
  async exportTransactions(format: 'csv' | 'xlsx' | 'json', filters: TransactionFilters = {}): Promise<Blob> {
    const queryParams = new URLSearchParams();
    queryParams.append('format', format);
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryParams.append(key, value.toString());
      }
    });

    const token = this.getAuthToken();
    const response = await fetch(`${API_BASE_URL}/transactions/export?${queryParams.toString()}`, {
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });

    if (!response.ok) {
      throw new Error(`Export failed: ${response.statusText}`);
    }

    return response.blob();
  }

  async importTransactions(file: File): Promise<ApiResponse<{
    imported: number;
    errors: Array<{ row: number; error: string }>;
  }>> {
    const formData = new FormData();
    formData.append('file', file);

    return this.makeRequest('/transactions/import', {
      method: 'POST',
      body: formData,
      headers: {},
    });
  }
}

// Create and export singleton instance
export const apiService = new ApiService();

// Export types for use in components
export type { 
  Transaction, 
  TransactionFilters, 
  DashboardStats, 
  ApiResponse 
};

// Helper functions
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const formatDate = (date: string | Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date));
};

export const getDateRangeFilter = (period: string): { startDate: string; endDate: string } => {
  const endDate = new Date();
  const startDate = new Date();

  switch (period) {
    case '7':
      startDate.setDate(endDate.getDate() - 7);
      break;
    case '30':
      startDate.setDate(endDate.getDate() - 30);
      break;
    case '90':
      startDate.setDate(endDate.getDate() - 90);
      break;
    case '365':
      startDate.setFullYear(endDate.getFullYear() - 1);
      break;
    default:
      startDate.setDate(endDate.getDate() - 30);
  }

  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0],
  };
};