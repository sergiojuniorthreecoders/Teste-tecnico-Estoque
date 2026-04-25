import axios, { AxiosError } from 'axios';

// All product API calls go through the Next.js proxy route.
// The server reads the encrypted HttpOnly cookie, decrypts the JWT,
// and forwards the request to the backend — the client never sees the token.
const api = axios.create({
  baseURL: '/api/proxy',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Session expired or missing — redirect to login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
