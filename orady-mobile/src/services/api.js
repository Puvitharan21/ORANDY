import axios from 'axios';
import { Platform } from 'react-native';

// Use the local LAN IP to ensure Expo Go on physical devices can connect
// (Windows IP is 192.168.8.119)
const HOST_IP = '192.168.8.119';

const BASE_URL = `http://${HOST_IP}:5000/api`;

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// ─── AUTH ────────────────────────────────────────────────────────────────────
export const authAPI = {
  login:          (data) => api.post('/auth/login', data),
  register:       (data) => api.post('/auth/register', data),
  logout:         ()     => api.post('/auth/logout'),
  changePassword: (data) => api.post('/auth/change-password', data),
};

// ─── CONFIG ──────────────────────────────────────────────────────────────────
export const configAPI = {
  getUniversities: () => api.get('/universities'),
  getLocations:    () => api.get('/locations'),
};

// ─── USERS ───────────────────────────────────────────────────────────────────
export const usersAPI = {
  updateProfile: (id, data) => api.put(`/users/${id}`, data),
};

// ─── RIDES ───────────────────────────────────────────────────────────────────
export const ridesAPI = {
  getVehicleTypes: ()       => api.get('/config/vehicle-types'),
  /** body: { passenger_id, pickup_location, pickup_lat, pickup_lng,
   *          dropoff_location, dropoff_lat, dropoff_lng,
   *          vehicle_type, estimated_fare, distance_km } */
  createRequest:   (data)   => api.post('/ride-requests', data),
  getActiveRide:   (userId) => api.get(`/ride-requests/active/${userId}`),
  getRideById:     (id)     => api.get(`/ride-requests/${id}`),
  cancelRide:      (id)     => api.delete(`/ride-requests/${id}`),
  getHistory:      (userId) => api.get(`/ride-requests/history/${userId}`),
};

// ─── FOOD ────────────────────────────────────────────────────────────────────
export const foodAPI = {
  getRestaurants:    (params) => api.get('/restaurants', { params }),
  getRestaurantById: (id)     => api.get(`/restaurants/${id}`),
  getMenu:           (id)     => api.get(`/restaurants/${id}/menu`),
  /** body: { user_id, restaurant_id, total_amount, payment_method,
   *          delivery_address, phone?, items: [{id, quantity, price}] } */
  createOrder:       (data)   => api.post('/orders', data),
  getUserOrders:     (userId) => api.get(`/orders/user/${userId}`),
};

// ─── ROOMS ───────────────────────────────────────────────────────────────────
export const roomsAPI = {
  getRooms:       (params) => api.get('/rooms', { params }),
  getRoomById:    (id)     => api.get(`/rooms/${id}`),
  /** body: { partner_id, room_id, guest_name, guest_phone, check_in, total_price } */
  createBooking:  (data)   => api.post('/bookings', data),
  getUserBookings:(phone)  => api.get(`/bookings/guest/${phone}`),
};

// ─── PARTNERS ────────────────────────────────────────────────────────────────
export const partnerAPI = {
  getFoodDashboard: (partnerId) => Promise.all([
    api.get(`/partners/restaurants/${partnerId}`),
    api.get(`/partners/orders/${partnerId}`),
  ]),
  getRoomsDashboard: (partnerId) => Promise.all([
    api.get(`/partners/rooms/${partnerId}`),
    api.get(`/partners/bookings/${partnerId}`),
  ]),
  updateOrderStatus: (orderId, status) => api.put(`/partners/orders/${orderId}`, { status }),
  updateBookingStatus: (bookingId, status) => api.put(`/partners/bookings/${bookingId}`, { status }),
  addMenuItem: (partnerId, data) => api.post(`/partners/restaurants/${partnerId}/menu`, data),
  deleteMenuItem: (partnerId, itemId) => api.delete(`/partners/restaurants/${partnerId}/menu/${itemId}`),
};

export default api;
