import axios from 'axios';
import { Platform } from 'react-native';

// In Android emulator use 10.0.2.2, on iOS simulator use localhost, or update with your local Wi-Fi IP
const BASE_URL = Platform.OS === 'android' ? 'http://10.0.2.2:5000/api' : 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  updateProfile: (id, data) => api.put(`/users/${id}`, data),
};

export const ridesAPI = {
  getVehicleTypes: () => api.get('/config/vehicle-types'),
  createRequest: (data) => api.post('/ride-requests', data),
  getActiveRequest: (userId) => api.get(`/ride-requests/active/${userId}`),
  cancelRequest: (requestId) => api.delete(`/ride-requests/${requestId}`),
  getHistory: (userId) => api.get(`/ride-requests/history/${userId}`),
};

export const foodAPI = {
  getRestaurants: (params) => api.get('/restaurants', { params }),
  getRestaurantById: (id) => api.get(`/restaurants/${id}`),
  createOrder: (data) => api.post('/food/orders', data),
  getUserOrders: (phone) => api.get(`/food/orders/user/${phone}`),
};

export const roomsAPI = {
  getRooms: (params) => api.get('/rooms', { params }),
  getRoomById: (id) => api.get(`/rooms/${id}`),
  createBooking: (data) => api.post('/bookings', data),
  getUserBookings: (phone) => api.get(`/bookings/user/${phone}`),
};

export default api;
