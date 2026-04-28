import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  signup: (data: any) => api.post('/auth/signup', data),
  login: (data: any) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// Policy APIs
export const policyAPI = {
  getPolicy: () => api.get('/policy'),
  activatePolicy: (data: any) => api.post('/policy/activate', data),
  getPricing: () => api.get('/policy/pricing'),
  getExclusions: () => api.get('/policy/exclusions'),
  calculatePremium: (data: any) => api.post('/policy/calculate', data),
};

// Claims APIs
export const claimsAPI = {
  getClaims: () => api.get('/claims'),
  getClaim: (id: string) => api.get(`/claims/${id}`),
  getStats: () => api.get('/claims/user/stats'),
};

// Events APIs
export const eventsAPI = {
  createEvent: (data: any) => api.post('/events', data),
  simulateEvent: (data: any) => api.post('/events/simulate', data),
  getEvents: () => api.get('/events'),
};

// Status/Dashboard APIs
export const statusAPI = {
  getDashboard: () => api.get('/status'),
};

// Admin APIs
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (page = 1, limit = 20) => api.get(`/admin/users?page=${page}&limit=${limit}`),
};

// Mock APIs
const MOCK_API_URL = process.env.NEXT_PUBLIC_MOCK_API_URL || 'http://localhost:5001';

export const mockAPI = {
  getWeather: (city = 'Mumbai') => axios.get(`${MOCK_API_URL}/mock/weather?city=${city}`),
  getAQI: (city = 'Mumbai') => axios.get(`${MOCK_API_URL}/mock/aqi?city=${city}`),
  getGovtAlerts: (city = 'Mumbai', state = 'Maharashtra') => 
    axios.get(`${MOCK_API_URL}/mock/govt?city=${city}&state=${state}`),
  getNews: (category = 'all') => axios.get(`${MOCK_API_URL}/mock/news?category=${category}`),
};

export default api;
