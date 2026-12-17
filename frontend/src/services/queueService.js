import api from './api.js';

// Public
export const getQueueStatus = () => api.get('/queue/status').then((r) => r.data);

// Customer
export const createTicket = () => api.post('/tickets').then((r) => r.data.ticket);
export const getMyTicket = () => api.get('/tickets/my-ticket').then((r) => r.data.ticket);
export const getMyHistory = () => api.get('/tickets/my-history').then((r) => r.data.tickets);
export const cancelMyTicket = (id) => api.patch(`/tickets/${id}/cancel`).then((r) => r.data.ticket);

// Admin
export const getAdminDashboard = () => api.get('/admin/dashboard').then((r) => r.data);
export const getAdminTickets = (status) =>
  api.get('/admin/tickets', { params: status ? { status } : {} }).then((r) => r.data.tickets);
export const callNextTicket = () => api.patch('/admin/next').then((r) => r.data);
export const completeTicket = (id) => api.patch(`/admin/${id}/complete`).then((r) => r.data.ticket);
export const adminCancelTicket = (id) => api.patch(`/admin/${id}/cancel`).then((r) => r.data.ticket);
