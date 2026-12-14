import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');

const API = axios.create({
  baseURL: API_BASE_URL,
});

/**
 * Resolve relative upload paths (e.g. /uploads/item-123.png) for both local dev & Render production
 */
export const getMediaUrl = (filePath) => {
  if (!filePath) return '';
  if (filePath.startsWith('http')) return filePath;
  const origin = API_BASE_URL.replace(/\/api\/?$/, '');
  return `${origin}${filePath}`;
};

// Attach JWT token to all requests if present
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('findora_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercept 401 unauthorized to automatically log out if expired
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Don't redirect on login failure
      if (!error.config.url.includes('/auth/login') && !error.config.url.includes('/auth/register')) {
        localStorage.removeItem('findora_token');
        localStorage.removeItem('findora_user');
      }
    }
    return Promise.reject(error);
  }
);

// Auth Endpoints
export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  getMe: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/me', data),
};

// Items Endpoints
export const itemAPI = {
  getItems: (params) => API.get('/items', { params }),
  getItemById: (id) => API.get(`/items/${id}`),
  createItem: (formData, onUploadProgress) =>
    API.post('/items', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    }),
  updateItem: (id, formData) =>
    API.put(`/items/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deleteItem: (id) => API.delete(`/items/${id}`),
  getMyReports: () => API.get('/items/me/reports'),
  getSmartMatches: (id) => API.get(`/items/${id}/smart-matches`),
};

// Claims Endpoints
export const claimAPI = {
  submitClaim: (formData) =>
    API.post('/claims', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getMyClaims: () => API.get('/claims/my-claims'),
  getClaimById: (id) => API.get(`/claims/${id}`),
  getItemClaims: (itemId) => API.get(`/claims/item/${itemId}`),
};

// Moderation Endpoints
export const modAPI = {
  getAllClaims: (params) => API.get('/moderation/claims', { params }),
  reviewClaim: (id, data) => API.patch(`/moderation/claims/${id}`, data),
  resolveItem: (id) => API.patch(`/moderation/items/${id}/resolve`),
  getStats: () => API.get('/moderation/stats'),
};

// Admin Endpoints
export const adminAPI = {
  getAllUsers: (params) => API.get('/admin/users', { params }),
  updateUserRole: (id, role) => API.patch(`/admin/users/${id}/role`, { role }),
  getItemsForApproval: (params) => API.get('/admin/items', { params }),
  reviewItemApproval: (id, approvalStatus) =>
    API.patch(`/admin/items/${id}/approval`, { approvalStatus }),
  getAuditLogs: (params) => API.get('/admin/audit-logs', { params }),
  getMetrics: () => API.get('/admin/metrics'),
};

export default API;
