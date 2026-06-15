-- PostgreSQL Schema for DBMS Project

-- Drop tables if they exist
DROP TABLE IF EXISTS inventory CASCADE;
DROP TABLE IF EXISTS locations CASCADE;
DROP TABLE IF EXISTS items CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- 1. Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    status VARCHAR(50) DEFAULT 'ACTIVE',
    online BOOLEAN DEFAULT FALSE
);

-- 2. Items table
CREATE TABLE items (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    sku VARCHAR(50) UNIQUE NOT NULL,
    category VARCHAR(50) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Locations table
CREATE TABLE locations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    address VARCHAR(255),
    type VARCHAR(50) NOT NULL -- WAREHOUSE, LAB, PRODUCTION, etc.
);

-- 4. Inventory table (monitors stock levels per item per location)
CREATE TABLE inventory (
    id SERIAL PRIMARY KEY,
    item_id INTEGER REFERENCES items(id) ON DELETE CASCADE,
    location_id INTEGER REFERENCES locations(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_item_location UNIQUE (item_id, location_id)
);

-- Seed Initial Data
INSERT INTO users (name, email, password, role, status, online) VALUES
('AUDZ Operator', 'admin@inventory.com', 'admin', 'ADMIN', 'ACTIVE', FALSE),
('Standard User', 'user@inventory.com', 'user', 'USER', 'ACTIVE', FALSE);

INSERT INTO items (name, description, sku, category, price) VALUES
('Holographic Neural HUD', 'Wearable augmented reality display for real-time telemetry.', 'SKU-NEURAL-HUD', 'Electronics', 2999.99),
('Quantum Processor Unit', 'High-speed quantum CPU core running at ultra-low temperatures.', 'SKU-QUANTUM-PROC', 'Electronics', 14999.99),
('Bio-chemical Spectrometer', 'High-resolution lab spectrometer for organic compound identification.', 'SKU-BIO-SPEC', 'Lab Equipment', 4500.00),
('Cryogenic Cooling Chamber', 'Storage module capable of holding liquid helium temperature levels.', 'SKU-CRYO-CHAMBER', 'Lab Equipment', 8500.00),
('Centrifuge Node X1', 'High-speed rotary lab separator for density-based fractionation.', 'SKU-CENTRIFUGE-X', 'Lab Equipment', 1200.00),
('Laser Interferometer', 'Precision optical distance measurement node using light interference.', 'SKU-LASER-INT', 'Lab Equipment', 3200.00);

INSERT INTO locations (name, address, type) VALUES
('Main Warehouse', 'Sector 7, Cyber-Dome Grid, Bangalore', 'WAREHOUSE'),
('Research Lab Alpha', 'Sublevel 4, Neo-Science Park, Bangalore', 'LAB'),
('Assembly Floor Beta', 'Zone B, Industrial Tech Sector, Bangalore', 'PRODUCTION');

INSERT INTO inventory (item_id, location_id, quantity) VALUES
(1, 1, 15), -- HUD in Warehouse
(1, 2, 3),  -- HUD in Lab Alpha (Low stock!)
(2, 1, 5),  -- CPU in Warehouse
(2, 3, 2),  -- CPU in Assembly Floor (Low stock!)
(3, 2, 8),  -- Spectrometer in Lab Alpha
(4, 2, 4),  -- Cryogenic chamber in Lab Alpha
(5, 2, 12), -- Centrifuge in Lab Alpha
(6, 2, 1);  -- Laser in Lab Alpha (Low stock!)
