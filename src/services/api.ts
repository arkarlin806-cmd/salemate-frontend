// import axios from 'axios';

// const api = axios.create({
//     baseURL: 'http://localhost:8000',
//     withCredentials: true,
//     withXSRFToken: true,
//     headers: {
//         Accept: 'application/json',
//         'Content-Type': 'application/json',
//     },
// });

// export default api;

import axios from 'axios';

const API_URL = (
    import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '');

const api = axios.create({
    baseURL: `${API_URL}/api`,
    withCredentials: true,
    withXSRFToken: true,

    headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
    },
});

// Sanctum CSRF Cookie
export const getCsrfCookie = async (): Promise<void> => {
    await axios.get(`${API_URL}/sanctum/csrf-cookie`, {
        withCredentials: true,
        withXSRFToken: true,
        headers: {
            Accept: 'application/json',
        },
    });
};

// API Response Interceptor
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            console.warn('Unauthenticated: Please login again.');
        }

        return Promise.reject(error);
    }
);

export default api;
