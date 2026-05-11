import axios from 'axios';

const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('amu_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('amu_token');
      localStorage.removeItem('amu_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const login = (data) => API.post('/auth/login', data);
export const register = (data) => API.post('/auth/register', data);
export const getMe = () => API.get('/auth/me');

// Products
export const getProducts = (params) => API.get('/products', { params });
export const getProduct = (id) => API.get(`/products/${id}`);
export const createProduct = (data) => API.post('/products', data);
export const submitLabResult = (id, data) => API.put(`/products/${id}/lab-result`, data);
export const verifyProduct = (id) => API.put(`/products/${id}/verify`);
export const deleteProduct = (id) => API.delete(`/products/${id}`);

// Alerts
export const getAlerts = (params) => API.get('/alerts', { params });
export const markAlertRead = (id) => API.put(`/alerts/${id}/read`);
export const markAllAlertsRead = () => API.put('/alerts/read-all');

// Analytics
export const getOverview = () => API.get('/analytics/overview');
export const getAmuTrends = () => API.get('/analytics/amu-trends');
export const getByRegion = () => API.get('/analytics/by-region');
export const getByAntimicrobial = () => API.get('/analytics/by-antimicrobial');
export const getByProductType = () => API.get('/analytics/by-product-type');
export const getRiskIndicators = () => API.get('/analytics/risk-indicators');
export const getMrlReference = () => API.get('/analytics/mrl-reference');

// Admin
export const getAdminUsers = () => API.get('/admin/users');
export const getAdminStats = () => API.get('/admin/stats');

export default API;
