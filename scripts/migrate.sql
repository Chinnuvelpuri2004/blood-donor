-- Blood Finder Database Schema
-- Create database (run this first if database doesn't exist)
-- CREATE DATABASE bloodfinder;

USE bloodfinder;

-- Donors table
CREATE TABLE IF NOT EXISTS donors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    blood_type ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
    location VARCHAR(100) NOT NULL,
    city VARCHAR(50) NOT NULL,
    state VARCHAR(50) NOT NULL,
    is_available BOOLEAN DEFAULT TRUE,
    last_donation_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Blood requests table
CREATE TABLE IF NOT EXISTS blood_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_name VARCHAR(100) NOT NULL,
    contact_person VARCHAR(100) NOT NULL,
    contact_phone VARCHAR(20) NOT NULL,
    blood_type ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
    hospital VARCHAR(100) NOT NULL,
    location VARCHAR(100) NOT NULL,
    city VARCHAR(50) NOT NULL,
    state VARCHAR(50) NOT NULL,
    urgency ENUM('Low', 'Medium', 'High', 'Critical') DEFAULT 'Medium',
    status ENUM('Open', 'Fulfilled', 'Cancelled') DEFAULT 'Open',
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Admin users table
CREATE TABLE IF NOT EXISTS admin_users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default admin user (password: admin123)
INSERT INTO admin_users (username, email, password_hash) 
VALUES ('admin', 'admin@bloodfinder.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi')
ON DUPLICATE KEY UPDATE username = username;

-- Sample data for testing
INSERT INTO donors (name, email, phone, blood_type, location, city, state, is_available) VALUES
('John Doe', 'john@example.com', '1234567890', 'O+', 'Downtown', 'New York', 'NY', TRUE),
('Jane Smith', 'jane@example.com', '0987654321', 'A+', 'Uptown', 'New York', 'NY', TRUE),
('Mike Johnson', 'mike@example.com', '1122334455', 'B+', 'Midtown', 'Los Angeles', 'CA', TRUE),
('Sarah Wilson', 'sarah@example.com', '5566778899', 'AB-', 'Suburb', 'Chicago', 'IL', FALSE),
('David Brown', 'david@example.com', '9988776655', 'O-', 'Center', 'Houston', 'TX', TRUE);

INSERT INTO blood_requests (patient_name, contact_person, contact_phone, blood_type, hospital, location, city, state, urgency, description) VALUES
('Emergency Patient', 'Dr. Smith', '1112223333', 'O+', 'City Hospital', 'Emergency Ward', 'New York', 'NY', 'Critical', 'Emergency surgery required'),
('Regular Patient', 'Nurse Johnson', '4445556666', 'A+', 'General Hospital', 'Ward 3', 'Los Angeles', 'CA', 'Medium', 'Scheduled surgery next week');

