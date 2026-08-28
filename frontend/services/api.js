import axios from 'axios';

const api = axios.create({
    baseURL: '/api/v1', // Now proxied through Next.js
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Global 401 handler: logout and redirect
            localStorage.removeItem('token');
            localStorage.removeItem('isLoggedIn');
            if (typeof window !== 'undefined') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export const authService = {
    login: async (email, password) => {
        const response = await api.post('/auth/login', { email, password });
        if (response.data.access_token) {
            localStorage.setItem('token', response.data.access_token);
        }
        return response.data;
    },
    register: async (name, email, password) => {
        const response = await api.post('/auth/register', { email, password, full_name: name });
        if (response.data.access_token) {
            localStorage.setItem('token', response.data.access_token);
        }
        return response.data;
    },
    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('isLoggedIn');
    },
    getUserProfile: async () => {
        const response = await api.get('/users/me');
        return response.data;
    }
};

export default api;
