// Authentication utilities
export const setAuthToken = (token: string) => {
  console.log('setAuthToken - Setting token:', token);
  console.log('setAuthToken - Token type:', typeof token);
  console.log('setAuthToken - Token valid?', token && typeof token === 'string' && token !== 'undefined');
  
  if (!token || typeof token !== 'string' || token === 'undefined') {
    console.error('setAuthToken - Invalid token provided:', token);
    return;
  }
  localStorage.setItem('authToken', token);
};

export const getAuthToken = () => {
  const token = localStorage.getItem('authToken');
  console.log('getAuthToken - Raw value:', token);
  console.log('getAuthToken - Type:', typeof token);
  console.log('getAuthToken - Is null/undefined?', token == null);
  
  // Clear corrupted tokens
  if (token === 'undefined' || token === 'null') {
    console.warn('getAuthToken - Clearing corrupted token:', token);
    localStorage.removeItem('authToken');
    return null;
  }
  
  return token;
};

export const removeAuthToken = () => {
  localStorage.removeItem('authToken');
};

export const isAuthenticated = () => {
  return !!getAuthToken();
};
