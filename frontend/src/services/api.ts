import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
});

// ── Users ──────────────────────────────────────────────
export const getUsers = () => api.get('/users').then(r => r.data);
export const createUser = (data: any) => api.post('/users', data).then(r => r.data);
export const updateUser = (id: number, data: any) => api.patch(`/users/${id}`, data).then(r => r.data);
export const deleteUser = (id: number) => api.delete(`/users/${id}`).then(r => r.data);

// ── Categories ─────────────────────────────────────────
export const getCategories = () => api.get('/categories').then(r => r.data);
export const createCategory = (data: any) => api.post('/categories', data).then(r => r.data);
export const deleteCategory = (id: number) => api.delete(`/categories/${id}`).then(r => r.data);

// ── Products ───────────────────────────────────────────
export const getProducts = (onlyActive = false) =>
  api.get(`/products${onlyActive ? '?active=true' : ''}`).then(r => r.data);
export const createProduct = (data: any) => api.post('/products', data).then(r => r.data);
export const updateProduct = (id: number, data: any) => api.patch(`/products/${id}`, data).then(r => r.data);
export const deleteProduct = (id: number) => api.delete(`/products/${id}`).then(r => r.data);

// ── Tables ─────────────────────────────────────────────
export const getTables = () => api.get('/tables').then(r => r.data);
export const createTable = (data: any) => api.post('/tables', data).then(r => r.data);
export const deleteTable = (id: number) => api.delete(`/tables/${id}`).then(r => r.data);

// ── Orders ─────────────────────────────────────────────
export const getOrders = () => api.get('/orders').then(r => r.data);
export const getOrder = (id: number) => api.get(`/orders/${id}`).then(r => r.data);
export const getActiveOrderByTable = (tableId: number) =>
  api.get(`/orders/table/${tableId}/active`).then(r => r.data).catch(() => null);
export const openOrder = (data: any) => api.post('/orders', data).then(r => r.data);
export const addItem = (orderId: number, data: any) =>
  api.post(`/orders/${orderId}/items`, data).then(r => r.data);
export const removeItem = (orderId: number, itemId: number) =>
  api.delete(`/orders/${orderId}/items/${itemId}`).then(r => r.data);
export const requestPayment = (orderId: number) =>
  api.post(`/orders/${orderId}/request-payment`).then(r => r.data);
export const confirmPayment = (orderId: number) =>
  api.post(`/orders/${orderId}/confirm-payment`).then(r => r.data);

// ── Dashboard ──────────────────────────────────────────
export const getDashboardSummary = () => api.get('/dashboard/summary').then(r => r.data);

export default api;
