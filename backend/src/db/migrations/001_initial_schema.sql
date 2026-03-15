-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create InventoryItems Table
CREATE TABLE inventory_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(100),
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    reorder_threshold INTEGER NOT NULL DEFAULT 0,
    unit_price DECIMAL(10, 2),
    supplier VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraint: Stock quantity cannot be negative
    CONSTRAINT inventory_items_stock_quantity_check CHECK (stock_quantity >= 0)
);

-- Create StockTransactions Table
CREATE TABLE stock_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    item_id UUID NOT NULL,
    change_type VARCHAR(50) NOT NULL,
    quantity INTEGER NOT NULL,
    reason text,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign Key constraint
    CONSTRAINT fk_stock_transactions_item_id
        FOREIGN KEY (item_id)
        REFERENCES inventory_items(id)
        ON DELETE RESTRICT
);

-- Trigger to automatically update 'updated_at' on inventory_items
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = NOW();
   RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_inventory_items_updated_at
BEFORE UPDATE ON inventory_items
FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Indexes for Query Optimization
-- Speeds up SKU lookups (already implicitly indexed by UNIQUE, but good practice to document)
CREATE INDEX idx_inventory_items_sku ON inventory_items(sku);
-- Speeds up category filtering
CREATE INDEX idx_inventory_items_category ON inventory_items(category);
-- Speeds up low-stock alerts queries (where stock_quantity <= reorder_threshold)
CREATE INDEX idx_inventory_items_stock_alert ON inventory_items(stock_quantity);
-- Speeds up transaction history queries for a specific item
CREATE INDEX idx_stock_transactions_item_id ON stock_transactions(item_id);
-- Speeds up retrieving recent transactions globally
CREATE INDEX idx_stock_transactions_timestamp ON stock_transactions(timestamp DESC);
