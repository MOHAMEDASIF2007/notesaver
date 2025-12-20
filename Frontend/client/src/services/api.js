import axios from 'axios';
import { getToken } from '../utils/auth';

// Create an Axios instance
const api = axios.create({
    baseURL: '/api', // Proxy in vite.config.js handles forwarding to http://localhost:5000
});

// Add a request interceptor to include the JWT in headers
api.interceptors.request.use(
    (config) => {
        const token = getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;
