// Local Storage Utilities for Personal Finance Assistant

interface StorageKeys {
  AUTH_TOKEN: 'auth_token';
  USER_PROFILE: 'user_profile';
  APP_PREFERENCES: 'app_preferences';
  DASHBOARD_CACHE: 'dashboard_cache';
  TRANSACTIONS_CACHE: 'transactions_cache';
}

const STORAGE_KEYS: StorageKeys = {
  AUTH_TOKEN: 'auth_token',
  USER_PROFILE: 'user_profile', 
  APP_PREFERENCES: 'app_preferences',
  DASHBOARD_CACHE: 'dashboard_cache',
  TRANSACTIONS_CACHE: 'transactions_cache',
};

interface UserProfile {
  id: string;
  name: string;
  email: string;
  fullName?: string;
  timezone?: string;
  profilePicture?: string;
}

interface AppPreferences {
  currency: string;
  dateFormat: string;
  theme: 'light' | 'dark';
  language: string;
}

interface CacheItem<T> {
  data: T;
  timestamp: number;
  ttl: number; // Time to live in milliseconds
}

class StorageService {
  private isClient(): boolean {
    return typeof window !== 'undefined';
  }

  private setItem(key: string, value: any): void {
    if (!this.isClient()) return;
    
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error setting localStorage item ${key}:`, error);
    }
  }

  private getItem<T>(key: string): T | null {
    if (!this.isClient()) return null;

    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Error getting localStorage item ${key}:`, error);
      return null;
    }
  }

  private removeItem(key: string): void {
    if (!this.isClient()) return;
    
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing localStorage item ${key}:`, error);
    }
  }

  // Authentication Token Management
  setAuthToken(token: string): void {
    this.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
  }

  getAuthToken(): string | null {
    return this.getItem<string>(STORAGE_KEYS.AUTH_TOKEN);
  }

  removeAuthToken(): void {
    this.removeItem(STORAGE_KEYS.AUTH_TOKEN);
  }

  isAuthenticated(): boolean {
    const token = this.getAuthToken();
    if (!token) return false;

    // Check if token is expired (basic check)
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return payload.exp > currentTime;
    } catch {
      return false;
    }
  }

  // User Profile Management
  setUserProfile(profile: UserProfile): void {
    this.setItem(STORAGE_KEYS.USER_PROFILE, profile);
  }

  getUserProfile(): UserProfile | null {
    return this.getItem<UserProfile>(STORAGE_KEYS.USER_PROFILE);
  }

  updateUserProfile(updates: Partial<UserProfile>): void {
    const currentProfile = this.getUserProfile();
    if (currentProfile) {
      const updatedProfile = { ...currentProfile, ...updates };
      this.setUserProfile(updatedProfile);
    }
  }

  removeUserProfile(): void {
    this.removeItem(STORAGE_KEYS.USER_PROFILE);
  }

  // App Preferences
  setAppPreferences(preferences: AppPreferences): void {
    this.setItem(STORAGE_KEYS.APP_PREFERENCES, preferences);
  }

  getAppPreferences(): AppPreferences {
    const stored = this.getItem<AppPreferences>(STORAGE_KEYS.APP_PREFERENCES);
    return stored || {
      currency: 'USD',
      dateFormat: 'MM/DD/YYYY',
      theme: 'light',
      language: 'en',
    };
  }

  updateAppPreferences(updates: Partial<AppPreferences>): void {
    const currentPreferences = this.getAppPreferences();
    const updatedPreferences = { ...currentPreferences, ...updates };
    this.setAppPreferences(updatedPreferences);
  }

  // Cache Management with TTL
  setCache<T>(key: string, data: T, ttlMinutes: number = 30): void {
    const cacheItem: CacheItem<T> = {
      data,
      timestamp: Date.now(),
      ttl: ttlMinutes * 60 * 1000, // Convert to milliseconds
    };
    this.setItem(key, cacheItem);
  }

  getCache<T>(key: string): T | null {
    const cacheItem = this.getItem<CacheItem<T>>(key);
    
    if (!cacheItem) return null;

    const now = Date.now();
    const isExpired = (now - cacheItem.timestamp) > cacheItem.ttl;

    if (isExpired) {
      this.removeItem(key);
      return null;
    }

    return cacheItem.data;
  }

  // Dashboard Cache
  setDashboardCache(data: any): void {
    this.setCache(STORAGE_KEYS.DASHBOARD_CACHE, data, 15); // 15 minutes TTL
  }

  getDashboardCache(): any | null {
    return this.getCache(STORAGE_KEYS.DASHBOARD_CACHE);
  }

  // Transactions Cache  
  setTransactionsCache(data: any): void {
    this.setCache(STORAGE_KEYS.TRANSACTIONS_CACHE, data, 10); // 10 minutes TTL
  }

  getTransactionsCache(): any | null {
    return this.getCache(STORAGE_KEYS.TRANSACTIONS_CACHE);
  }

  // Utility Methods
  clearAllCache(): void {
    this.removeItem(STORAGE_KEYS.DASHBOARD_CACHE);
    this.removeItem(STORAGE_KEYS.TRANSACTIONS_CACHE);
  }

  clearAllData(): void {
    if (!this.isClient()) return;
    
    Object.values(STORAGE_KEYS).forEach(key => {
      this.removeItem(key);
    });
  }

  exportData(): string {
    if (!this.isClient()) return '{}';

    const data: Record<string, any> = {};
    
    Object.values(STORAGE_KEYS).forEach(key => {
      const item = this.getItem(key);
      if (item) {
        data[key] = item;
      }
    });

    return JSON.stringify(data, null, 2);
  }

  importData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);
      
      Object.entries(data).forEach(([key, value]) => {
        if (Object.values(STORAGE_KEYS).includes(key as any)) {
          this.setItem(key, value);
        }
      });

      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  }

  // Storage quota management
  getStorageInfo(): { used: number; available: number } {
    if (!this.isClient()) return { used: 0, available: 0 };

    let used = 0;
    try {
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          used += localStorage[key].length + key.length;
        }
      }
    } catch (error) {
      console.error('Error calculating storage usage:', error);
    }

    // Most browsers provide ~5-10MB for localStorage
    const available = 5 * 1024 * 1024; // 5MB estimate
    
    return { used, available };
  }

  isStorageAvailable(): boolean {
    if (!this.isClient()) return false;
    
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }
}

// Create and export singleton instance
export const storage = new StorageService();

// Export types for use in components
export type { UserProfile, AppPreferences, CacheItem };

// Export utility functions
export const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
  }).format(amount);
};

export const formatDate = (date: string | Date, format?: string): string => {
  const preferences = storage.getAppPreferences();
  const dateFormat = format || preferences.dateFormat || 'MM/DD/YYYY';
  
  const dateObj = new Date(date);
  
  switch (dateFormat) {
    case 'DD/MM/YYYY':
      return dateObj.toLocaleDateString('en-GB');
    case 'YYYY-MM-DD':
      return dateObj.toISOString().split('T')[0];
    default: // MM/DD/YYYY
      return dateObj.toLocaleDateString('en-US');
  }
};

export const getTimeZone = (): string => {
  const profile = storage.getUserProfile();
  return profile?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
};