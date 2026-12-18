-- =======================================================
-- Smart Society Management System - Complete Unified Database Init
-- =======================================================

CREATE DATABASE IF NOT EXISTS smart_society;
USE smart_society;

-- 1. USERS
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'resident', 'security') NOT NULL,
    avatar VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. RESIDENTS
CREATE TABLE IF NOT EXISTS residents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    apartment VARCHAR(50) NOT NULL,
    block VARCHAR(20),
    phone VARCHAR(20),
    occupation VARCHAR(100),
    join_date DATE,
    status ENUM('active', 'inactive', 'pending') DEFAULT 'active',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. COMPLAINTS
CREATE TABLE IF NOT EXISTS complaints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    resident_id INT NOT NULL,
    category VARCHAR(100) NOT NULL,
    priority ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
    status ENUM('open', 'in_progress', 'resolved', 'closed') DEFAULT 'open',
    title VARCHAR(200) NOT NULL,
    description TEXT,
    assigned_to INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
);

-- 4. MAINTENANCE BILLS
CREATE TABLE IF NOT EXISTS maintenance_bills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    resident_id INT NOT NULL,
    bill_month VARCHAR(7) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    due_date DATE NOT NULL,
    paid_date DATE NULL,
    status ENUM('paid', 'pending', 'overdue') DEFAULT 'pending',
    payment_method VARCHAR(50) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE
);

-- 5. VISITORS
CREATE TABLE IF NOT EXISTS visitors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    resident_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    phone VARCHAR(20),
    purpose VARCHAR(100),
    date DATE NOT NULL,
    check_in TIME,
    check_out TIME,
    status ENUM('expected', 'checked_in', 'checked_out', 'denied') DEFAULT 'expected',
    vehicle_no VARCHAR(50),
    qr_code_token VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE
);

-- 6. PARKING SLOTS
CREATE TABLE IF NOT EXISTS parking_slots (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slot_number VARCHAR(20) NOT NULL UNIQUE,
    floor VARCHAR(20) NOT NULL,
    type ENUM('two_wheeler', 'four_wheeler', 'ev', 'guest') NOT NULL,
    status ENUM('occupied', 'available', 'reserved', 'maintenance') DEFAULT 'available',
    resident_id INT NULL,
    vehicle_number VARCHAR(50) NULL,
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE SET NULL
);

-- 7. NOTICES
CREATE TABLE IF NOT EXISTS notices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category ENUM('general', 'maintenance', 'event', 'urgent') DEFAULT 'general',
    priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
    date DATE NOT NULL,
    is_pinned BOOLEAN DEFAULT FALSE,
    posted_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (posted_by) REFERENCES users(id) ON DELETE SET NULL
);

-- 8. FACILITY BOOKINGS
CREATE TABLE IF NOT EXISTS facility_bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    resident_id INT NOT NULL,
    facility ENUM('clubhouse', 'swimming_pool', 'gym', 'tennis_court', 'party_hall') NOT NULL,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    guests_count INT DEFAULT 1,
    status ENUM('confirmed', 'pending', 'cancelled') DEFAULT 'pending',
    amount DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE
);

-- =======================================================
-- SEED DATA (Default demo logins: password = password123)
-- =======================================================

-- Users
INSERT INTO users (id, name, email, password_hash, role, avatar, is_active) VALUES
(1, 'Admin Sharma', 'admin@smartsociety.com', '$2a$10$7Zz3k49zT7lqZ8/0qWfPmeqG3y6E8/B5gG0c2R6s9bZ0hK9m1aWq.', 'admin', 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin', 1),
(2, 'Rajesh Patel', 'rajesh.patel@gmail.com', '$2a$10$7Zz3k49zT7lqZ8/0qWfPmeqG3y6E8/B5gG0c2R6s9bZ0hK9m1aWq.', 'resident', 'https://api.dicebear.com/7.x/avataaars/svg?seed=rajesh', 1),
(3, 'Security Main Gate', 'security@smartsociety.com', '$2a$10$7Zz3k49zT7lqZ8/0qWfPmeqG3y6E8/B5gG0c2R6s9bZ0hK9m1aWq.', 'security', 'https://api.dicebear.com/7.x/avataaars/svg?seed=guard', 1)
ON DUPLICATE KEY UPDATE email=VALUES(email);

-- Residents
INSERT INTO residents (id, user_id, first_name, last_name, apartment, block, phone, occupation, join_date, status) VALUES
(1, 2, 'Rajesh', 'Patel', 'A-402', 'A', '+91 9876543210', 'Software Engineer', '2024-01-15', 'active')
ON DUPLICATE KEY UPDATE apartment=VALUES(apartment);

-- Sample Complaints
INSERT INTO complaints (id, resident_id, category, priority, status, title, description) VALUES
(1, 1, 'Plumbing', 'high', 'open', 'Water pipe leakage in kitchen sink', 'Continuous water dripping under kitchen cabinet.'),
(2, 1, 'Electrical', 'critical', 'in_progress', 'Power tripping in main board', 'MCB tripping frequently whenever AC is turned on.')
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- Sample Parking
INSERT INTO parking_slots (slot_number, floor, type, status, resident_id, vehicle_number) VALUES
('P-101', 'Basement 1', 'four_wheeler', 'occupied', 1, 'MH-02-AB-1234'),
('P-102', 'Basement 1', 'ev', 'available', NULL, NULL),
('P-103', 'Ground', 'guest', 'available', NULL, NULL)
ON DUPLICATE KEY UPDATE slot_number=VALUES(slot_number);

-- Sample Notices
INSERT INTO notices (title, description, category, priority, date, is_pinned, posted_by) VALUES
('Annual Society General Meeting', 'All owners and residents are requested to attend AGM on Sunday at Clubhouse.', 'event', 'high', CURDATE(), 1, 1),
('Water Tank Maintenance', 'Overhead water tank cleaning scheduled for Tuesday 10 AM to 2 PM.', 'maintenance', 'medium', CURDATE(), 0, 1);

