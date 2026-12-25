
import axios from 'axios';

const API_URL = (
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV
        ? 'http://127.0.0.1:8000'
        : window.location.origin)
).replace(/\/+$/, '');

const api = axios.create({
    baseURL: `${API_URL}/api`,
    withCredentials: true,
    withXSRFToken: true,
    headers: {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
    },
});

export const getCsrfCookie = async (): Promise<void> => {
    await axios.get(`${API_URL}/sanctum/csrf-cookie`, {
        withCredentials: true,
        withXSRFToken: true,
        headers: {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        },
    });
};

api.interceptors.response.use(
    response => response,
    error => {
        console.error('===== API ERROR =====');
        console.error('URL:', error.config?.url);
        console.error('METHOD:', error.config?.method);
        console.error('STATUS:', error.response?.status);
        console.error('RESPONSE:', error.response?.data);
        console.error('VALIDATION:', error.response?.data?.errors);

        return Promise.reject(error);
    }
);
export default api;
