-- ============================================
-- Smart Society Management System - Database Schema
-- ============================================

CREATE DATABASE IF NOT EXISTS smart_society;
USE smart_society;

-- ============================================
-- 1. USERS (login for Admin, Resident, Security)
-- ============================================
CREATE TABLE users (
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

-- ============================================
-- 2. RESIDENTS (matches residentService.js fields:
--    name, firstName, lastName, email, phone, apartment,
--    occupation, avatar, joinDate, isActive, status)
-- ============================================
CREATE TABLE residents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    apartment VARCHAR(50) NOT NULL,        -- e.g. "B-204"
    block VARCHAR(20),
    phone VARCHAR(20),
    occupation VARCHAR(100),
    join_date DATE,
    status ENUM('active', 'inactive', 'pending') DEFAULT 'active',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- 3. COMPLAINTS
-- ============================================
CREATE TABLE complaints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    resident_id INT NOT NULL,
    category VARCHAR(100) NOT NULL,         -- e.g. Plumbing, Electrical, Security
    priority ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
    status ENUM('open', 'in_progress', 'resolved', 'closed') DEFAULT 'open',
    title VARCHAR(200) NOT NULL,
    description TEXT,
    assigned_to INT,                        -- staff/admin user id
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
);

-- ============================================
-- 4. MAINTENANCE BILLS
-- ============================================
CREATE TABLE bills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    resident_id INT NOT NULL,
    month VARCHAR(20) NOT NULL,             -- e.g. "July 2026"
    amount DECIMAL(10,2) NOT NULL,
    due_date DATE NOT NULL,
    status ENUM('paid', 'unpaid', 'overdue') DEFAULT 'unpaid',
    paid_at TIMESTAMP NULL,
    payment_method VARCHAR(50),
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE
);

-- ============================================
-- 5. VISITORS
-- ============================================
CREATE TABLE visitors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    phone VARCHAR(20),
    purpose VARCHAR(200),
    resident_id INT NOT NULL,               -- whom they're visiting
    vehicle_no VARCHAR(20),
    qr_code VARCHAR(255),
    entry_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    exit_time TIMESTAMP NULL,
    approved_by INT,                        -- security staff user id
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ============================================
-- 6. PARKING
-- ============================================
CREATE TABLE parking (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slot_no VARCHAR(20) NOT NULL UNIQUE,     -- e.g. "P-104"
    resident_id INT,
    vehicle_no VARCHAR(20),
    vehicle_type ENUM('car', 'bike', 'other') DEFAULT 'car',
    status ENUM('occupied', 'vacant', 'reserved') DEFAULT 'vacant',
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE SET NULL
);

-- ============================================
-- 7. NOTICES
-- ============================================
CREATE TABLE notices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    posted_by INT NOT NULL,
    priority ENUM('normal', 'important', 'urgent') DEFAULT 'normal',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NULL,
    FOREIGN KEY (posted_by) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- 8. FACILITY BOOKINGS
-- ============================================
CREATE TABLE facilities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,             -- e.g. "Clubhouse", "Tennis Court"
    description TEXT,
    capacity INT,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE facility_bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    facility_id INT NOT NULL,
    resident_id INT NOT NULL,
    booking_date DATE NOT NULL,
    slot_time VARCHAR(50) NOT NULL,          -- e.g. "5:00 PM - 6:00 PM"
    status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE,
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE
);

-- ============================================
-- 9. ML-related tables (for prediction history/logging)
-- ============================================
CREATE TABLE utility_usage (
    id INT AUTO_INCREMENT PRIMARY KEY,
    resident_id INT,
    month VARCHAR(20) NOT NULL,
    electricity_kwh DECIMAL(10,2),
    water_kl DECIMAL(10,2),
    predicted_electricity DECIMAL(10,2),     -- ML forecast output
    predicted_water DECIMAL(10,2),
    FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE
);

-- ============================================
-- Sample seed data (optional, for testing)
-- ============================================
INSERT INTO users (name, email, password_hash, role) VALUES
('Admin User', 'admin@smartsociety.com', 'hashed_password_here', 'admin'),
('Security Guard', 'security@smartsociety.com', 'hashed_password_here', 'security');

INSERT INTO facilities (name, description, capacity) VALUES
('Clubhouse', 'Main community hall', 100),
('Tennis Court', 'Outdoor tennis court', 4),
('Swimming Pool', 'Community pool', 30),
('Gym', 'Fitness center', 20);
