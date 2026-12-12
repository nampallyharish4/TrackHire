import api from './axios';

// Auth API endpoints
export const authApi = {
  // Register a new user
  register: async (userData) => {
    const response = await api.post('/api/auth/register', userData);
    return response.data;
  },

  // Login existing user
  login: async (credentials) => {
    const response = await api.post('/api/auth/login', credentials);
    return response.data;
  },

  // Get current user profile
  getMe: async () => {
    const response = await api.get('/api/auth/me');
    return response.data;
  },

  // Logout - clear local storage
  logout: async () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};