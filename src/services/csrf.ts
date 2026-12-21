
import axios from 'axios';

const API_URL = (
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV
        ? 'http://127.0.0.1:8000'
        : window.location.origin)
).replace(/\/+$/, '');

export async function getCsrfCookie(): Promise<void> {
    await axios.get(`${API_URL}/sanctum/csrf-cookie`, {
        withCredentials: true,
        withXSRFToken: true,
        headers: {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        },
    });
}
