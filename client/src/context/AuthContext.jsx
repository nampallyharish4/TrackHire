import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/auth.api';
import { applicationsApi } from '../api/applications.api';

// AuthContext with default values
const AuthContext = createContext({
  user: null,
  token: null,
  loading: true,
  login: () => {},
  register: () => {},
  logout: () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // Check token on mount and verify user
  useEffect(() => {
    const initializeAuth = async () => {
      if (token) {
        try {
          const response = await authApi.getMe();
          setUser(response.data.user);
        } catch (error) {
          // Token is invalid, clear it
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, [token]);

  // Login function
  const login = async (credentials) => {
    setLoading(true);
    try {
      const response = await authApi.login(credentials);
      const { user, token: newToken } = response.data;

      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(user));

      setToken(newToken);
      setUser(user);
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Register function
  const register = async (userData) => {
    setLoading(true);
    try {
      const response = await authApi.register(userData);
      const { user, token: newToken } = response.data;

      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(user));

      setToken(newToken);
      setUser(user);
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    await authApi.logout();
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={user: user, token: token, loading: loading, login, register, logout}
    >
      {children}
    </AuthContext.Provider>
  );
};