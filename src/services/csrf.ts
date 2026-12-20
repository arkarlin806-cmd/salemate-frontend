
import axios from 'axios';

export async function getCsrfCookie(): Promise<void> {
    await axios.get(
        'http://localhost:8000/sanctum/csrf-cookie',
        {
            withCredentials: true,
        }
    );
}
