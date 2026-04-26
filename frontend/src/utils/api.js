import axios from 'axios';

// Create an axios instance with default config
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the auth token in requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add a response interceptor to handle common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized errors by redirecting to login
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication APIs
export const authAPI = {
  login: (formData) => {
    // For login, we need to use form data and set the correct content type
    return axios.post('/api/auth/login', formData, {
      baseURL: process.env.REACT_APP_API_URL || '',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
  },
  register: (userData) => api.post('/api/auth/register', userData),
  getProfile: () => api.get('/api/users/me'),
  updateProfile: (userData) => api.put('/api/users/me', userData),
  updateBaseCountry: (data) => api.patch('/api/users/me/country', null, { params: { country_id: data.country_id } }),
};

// Geography APIs
export const geographyAPI = {
  getCountries: (activeOnly = true) => api.get('/api/geography/countries', { params: { active_only: activeOnly } }),
  getCountry: (id) => api.get(`/api/geography/countries/${id}`),
  getProvinces: (countryId) => api.get('/api/geography/provinces', { params: { country_id: countryId } }),
  getProvince: (id) => api.get(`/api/geography/provinces/${id}`),
  updateCountry: (id, countryData) => api.put(`/api/geography/countries/${id}`, countryData),
};

// User Management APIs (Admin)
export const userAPI = {
  getUsers: () => api.get('/api/users/'),
  getUser: (id) => api.get(`/api/users/${id}`),
  updateStatus: (id, statusData) => api.put(`/api/users/${id}/status`, statusData),
  deleteUser: (id) => api.delete(`/api/users/${id}`),
};

// Alert APIs
export const alertAPI = {
  getAlerts: (params) => api.get('/api/alerts/', { params }),
  getAlert: (id) => api.get(`/api/alerts/${id}`),
  createAlert: (alertData) => api.post('/api/alerts/', alertData),
  updateAlert: (id, alertData) => api.put(`/api/alerts/${id}`, alertData),
  deleteAlert: (id) => api.delete(`/api/alerts/${id}`),
  updateAlertStatus: (id, statusData) => api.patch(`/api/alerts/${id}/status`, statusData),
};

// Map APIs
export const mapAPI = {
  getLayers: () => api.get('/api/map/layers'),
  getProtectedAreas: () => api.get('/api/map/protected-areas'),
  getAlerts: (params) => api.get('/api/map/alerts', { params }),
};

// Report APIs
export const reportAPI = {
  getReportTemplates: () => api.get('/api/reports'),
  generateReport: (reportData) => api.post('/api/reports', reportData),
  listReports: (params) => api.get('/api/reports/list', { params }),
  getReport: (id) => api.get(`/api/reports/${id}`),
  updateReport: (id, reportData) => api.put(`/api/reports/${id}`, reportData),
  getStatistics: (params) => api.get('/api/reports/statistics', { params }),
};

// Protected Areas APIs
export const protectedAreaAPI = {
  getProtectedAreas: () => api.get('/api/protected-areas/'),
  getProtectedArea: (id) => api.get(`/api/protected-areas/${id}`),
  createProtectedArea: (areaData) => api.post('/api/protected-areas/', areaData),
  updateProtectedArea: (id, areaData) => api.put(`/api/protected-areas/${id}`, areaData),
  deleteProtectedArea: (id) => api.delete(`/api/protected-areas/${id}`),
  getGeoJSON: (params) => api.get('/api/protected-areas/geojson/all', { params }),
};

// Dashboard APIs
export const dashboardAPI = {
  getSummary: () => api.get('/api/dashboard/summary'),
  getActivities: () => api.get('/api/dashboard/activities'),
};

// Education APIs
export const educationAPI = {
  listStories: (params) => api.get('/api/education/stories', { params }),
  getStory: (id) => api.get(`/api/education/stories/${id}`),
  createStory: (data) => api.post('/api/education/stories', data),
  updateStory: (id, data) => api.put(`/api/education/stories/${id}`, data),
  deleteStory: (id) => api.delete(`/api/education/stories/${id}`),
};

<<<<<<< Updated upstream
=======
// AI Assistant APIs
export const assistantAPI = {
  query: (payload) => api.post('/api/assistant/query', payload),
  getSuggestions: () => api.get('/api/assistant/suggestions'),
  getHistory: () => api.get('/api/assistant/history'),
  getConversation: (id) => api.get(`/api/assistant/history/${id}`),
  deleteConversation: (id) => api.delete(`/api/assistant/history/${id}`),
};

>>>>>>> Stashed changes
export default api;
