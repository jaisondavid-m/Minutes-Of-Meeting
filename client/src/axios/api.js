import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
  withCredentials: true, // Crucial for cookie-based authentication
});

// Since we use HTTP-only cookies, we do not need request/response interceptors 
// reading or writing tokens to localStorage.

export default api;