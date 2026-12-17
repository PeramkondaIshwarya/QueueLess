import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

// Attach the JWT to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('queueless_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Turns any axios error into a message that is safe to show the user. */
export const getErrorMessage = (err) =>
  err.response?.data?.message || (err.request ? 'Cannot reach the server. Check your connection.' : err.message);

export default api;
