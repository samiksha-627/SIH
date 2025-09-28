-- Drop existing tables to start fresh (optional, for development)
DROP TABLE IF EXISTS maintenance_logs;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS users;

-- Table for user authentication and roles
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'supervisor', -- 'supervisor' or 'admin'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Main table for track fitting product information
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    unique_id VARCHAR(100) UNIQUE NOT NULL,
    supplier VARCHAR(255),
    railway_region VARCHAR(100),
    lot_number VARCHAR(100),
    is_installed BOOLEAN DEFAULT FALSE,
    nearest_station VARCHAR(255),
    combination_number VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Separate table for maintenance logs
CREATE TABLE maintenance_logs (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    supervisor_name VARCHAR(255) NOT NULL,
    maintenance_date DATE NOT NULL,
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Trigger to automatically update the 'updated_at' timestamp on the products table
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_product_modtime
BEFORE UPDATE ON products
FOR EACH ROW
EXECUTE FUNCTION update_modified_column();

-- Insert a default admin user for initial login
-- Password is 'admin123'
INSERT INTO users (username, password_hash, role) VALUES ('admin', '$2a$10$f/U.xN5.Elg2Vz2/oVdwhe1W5ILUAbgRHzdHHcW8jY8q62klbL/aS', 'admin');