-- Comprehensive Mock Data for ORADY Super App
-- Run this AFTER creating the tables with schema.sql
-- Contains mock data for ALL tables in the database.

USE ORADYapp_db;

-- 1. USERS (Customers)
INSERT IGNORE INTO users (id, email, password_hash, name, phone, user_type, location_type, location_name) VALUES
(1, 'student1@uni.ac.lk', '$2b$10$VuYNxDV1a6hMoNSdYrX18OiunHHGrtTqTM1JwECPyiBHNoWLfIH9K', 'Nimal Student', '0701234567', 'student', 'university', 'University of Colombo'),
(2, 'worker1@city.com', '$2b$10$VuYNxDV1a6hMoNSdYrX18OiunHHGrtTqTM1JwECPyiBHNoWLfIH9K', 'Sunil Worker', '0761234567', 'worker', 'city', 'Colombo');

-- 2. PARTNERS (Providers)
INSERT IGNORE INTO partners (id, email, password_hash, name, phone, type, status) VALUES
(1, 'canteen@uni.com', '$2b$10$VuYNxDV1a6hMoNSdYrX18OiunHHGrtTqTM1JwECPyiBHNoWLfIH9K', 'Campus Canteen', '0771112222', 'Food', 'Active'),
(2, 'citywok@gmail.com', '$2b$10$VuYNxDV1a6hMoNSdYrX18OiunHHGrtTqTM1JwECPyiBHNoWLfIH9K', 'City Wok', '0773334444', 'Food', 'Active'),
(3, 'saman@rider.com', '$2b$10$VuYNxDV1a6hMoNSdYrX18OiunHHGrtTqTM1JwECPyiBHNoWLfIH9K', 'Saman Perera', '0715556666', 'Rider', 'Active'),
(4, 'kamal@hostel.com', '$2b$10$VuYNxDV1a6hMoNSdYrX18OiunHHGrtTqTM1JwECPyiBHNoWLfIH9K', 'Kamal Gunarathna', '0779998888', 'Room', 'Active');

-- 3. RESTAURANTS
INSERT IGNORE INTO restaurants (id, partner_id, name, cuisine_type, rating, delivery_time_min, delivery_time_max, image_url, category, address) VALUES
(1, 1, 'Campus Main Canteen', 'Rice & Curry', 4.5, 10, 20, '#4CAF50', 'uni', 'Near Science Block'),
(2, 1, 'Science Cafe', 'Short Eats', 4.2, 5, 15, '#8BC34A', 'uni', 'Science Faculty'),
(3, 2, 'City Wok', 'Chinese', 4.6, 25, 40, '#FF5722', 'city', 'Main Street, Colombo'),
(4, 2, 'Burger House', 'Fast Food', 4.3, 20, 35, '#FF9800', 'city', '2nd Cross Street');

-- 4. MENU ITEMS
INSERT IGNORE INTO menu_items (id, restaurant_id, name, description, price, image_url) VALUES
(1, 1, 'Fish Rice & Curry', 'Red rice with fish curry and 3 vegetables', 350.00, '#'),
(2, 1, 'Chicken Fried Rice', 'Spicy fried rice with chicken piece', 450.00, '#'),
(3, 1, 'Plain Tea', 'Hot plain tea with sugar', 30.00, '#'),
(4, 3, 'Nasi Goreng', 'Mixed rice with fried egg and satay', 1200.00, '#'),
(5, 3, 'Hot Butter Cuttlefish', 'Spicy batter fried cuttlefish', 1500.00, '#');

-- 5. VEHICLES
INSERT IGNORE INTO vehicles (id, partner_id, vehicle_type, model, plate_number, color, base_rate, per_km_rate) VALUES
(1, 3, 'Tuk', 'Bajaj RE', 'ABC-1234', 'Green', 100.00, 80.00),
(2, 3, 'Bike', 'Honda Dio', 'BCA-5678', 'Black', 50.00, 40.00);

-- 6. ROOMS
INSERT IGNORE INTO rooms (id, partner_id, title, description, price_per_month, property_type, location_name) VALUES
(1, 4, 'Single Room for Student', 'Quiet room with table and bed. Walking distance to campus.', 8500.00, 'Boarding', 'Colombo 03'),
(2, 4, 'Luxury Annex', '2 Bedrooms, attached bathroom. Ideal for students sharing.', 25000.00, 'House', 'Colombo 07');

-- 7. BOOKINGS
INSERT IGNORE INTO bookings (id, partner_id, room_id, guest_name, guest_phone, check_in, check_out, total_price, status) VALUES
(1, 4, 1, 'Nimal Student', '0701234567', '2026-09-01', '2027-08-31', 102000.00, 'Confirmed');

-- 8. ORDERS
INSERT IGNORE INTO orders (id, user_id, partner_id, restaurant_id, service_type, status, total_amount, payment_method, payment_status, delivery_address) VALUES
(1, 1, 1, 1, 'Food', 'Completed', 1150.00, 'Cash', 'Paid', 'UoC Science Faculty Gate'),
(2, 2, 2, 3, 'Food', 'Pending', 2700.00, 'Card', 'Paid', 'Office Tower A, Colombo');

-- 9. ORDER ITEMS
INSERT IGNORE INTO order_items (id, order_id, menu_item_id, quantity, price_at_time) VALUES
(1, 1, 1, 2, 350.00), -- 2x Fish Rice = 700
(2, 1, 2, 1, 450.00), -- 1x Chicken Rice = 450
(3, 2, 4, 1, 1200.00), -- 1x Nasi = 1200
(4, 2, 5, 1, 1500.00); -- 1x HBC = 1500

-- 10. REVIEWS
INSERT IGNORE INTO reviews (id, user_id, partner_id, order_id, rating, comment) VALUES
(1, 1, 1, 1, 5, 'Best rice and curry in the area! Very affordable.'),
(2, 2, 3, NULL, 4, 'Good ride, but the tuk was a bit old.');

-- 11. RIDER LOCATIONS
INSERT IGNORE INTO rider_locations (rider_id, current_lat, current_lng, is_online, is_available) VALUES
(3, 6.9271, 79.8612, TRUE, TRUE);

-- 12. RIDE REQUESTS
INSERT IGNORE INTO ride_requests (id, passenger_id, assigned_rider_id, pickup_location, pickup_lat, pickup_lng, dropoff_location, dropoff_lat, dropoff_lng, vehicle_type, status, estimated_fare, distance_km) VALUES
(1, 1, 3, 'University of Colombo', 6.9001, 79.8584, 'Bambalapitiya', 6.8850, 79.8560, 'Tuk', 'completed', 350.00, 3.2),
(2, 2, NULL, 'Colombo 07', 6.9147, 79.8711, 'Kollupitiya', 6.9090, 79.8520, 'Bike', 'pending', 180.00, 2.1);

-- 13. RIDE REQUEST RESPONSES
INSERT IGNORE INTO ride_request_responses (id, request_id, rider_id, response, response_time_seconds) VALUES
(1, 1, 3, 'accepted', 15),
(2, 2, 3, 'declined', 30);
