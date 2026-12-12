import axios from 'axios';

const resolveBaseUrl = () => {
  const configured = (import.meta.env.VITE_API_URL || '').trim();
  if (!configured || /^https?:\/\/(localhost|127\.0\.0\.1):5000(\/api)?\/?$/i.test(configured)) {
    return '';
  }
  return configured.replace(/\/api\/?$/i, '');
};

// Create Axios instance with same-origin fallback
const api = axios.create({
  baseURL: resolveBaseUrl(),
});

// Request interceptor: attach Authorization token from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: handle 401 errors - clear auth and redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const originalConfig = error.config;

    // On 401 error, clear auth and redirect to login (except login/register requests)
    if (error.response && error.response.status === 401 && !originalConfig._retry) {
      originalConfig._retry = true;

      // Don't redirect away from login/register pages
      const isAuthRequest =
        originalConfig.url?.includes('/login') || originalConfig.url?.includes('/register');

      if (!isAuthRequest) {
        // Clear auth storage
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        // Redirect to login
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default api;