import api from './api.js';

export const registerUser = (data) => api.post('/auth/register', data).then((r) => r.data);
export const loginUser = (data) => api.post('/auth/login', data).then((r) => r.data);
export const fetchMe = () => api.get('/auth/me').then((r) => r.data.user);
export const changePassword = (data) => api.patch('/auth/change-password', data).then((r) => r.data);
