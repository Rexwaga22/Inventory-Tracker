-- Seed Mock Data for Inventory Tracker

-- Insert Inventory Items
INSERT INTO inventory_items (id, name, sku, category, stock_quantity, reorder_threshold, unit_price, supplier) VALUES
('b0f1a1c1-4e2b-4d3a-9c4c-7b8f9e0d1a2b', 'Wireless Mouse', 'WM-001', 'Electronics', 50, 10, 25.99, 'TechLogics'),
('c1f2b2c2-5e3c-5d4b-ad5d-8c9f0e1d2b3c', 'Mechanical Keyboard', 'MK-002', 'Electronics', 15, 5, 89.50, 'GamerGear'),
('d2f3c3c3-6f4d-6e5c-be6e-9d0f1e2d3c4d', 'Office Chair', 'OC-003', 'Furniture', 8, 5, 149.00, 'EverComfort'),
('e3f4d4d4-7a5e-7f6d-cf7f-0e1f2e3d4c5e', 'Coffee Mug (Large)', 'CM-004', 'Kitchenware', 120, 20, 12.00, 'HomeGoods Co'),
('f4f5e5e5-8b6f-8a7e-df8f-1f2f3e4d5c6f', 'Laptop Stand', 'LS-005', 'Electronics', 4, 10, 35.00, 'TechLogics'), -- Low Stock Case
('a5f6f6f6-9c7a-9b8f-ef9f-2f3f4e5d6c7g', 'USB-C Cable 2m', 'UC-006', 'Electronics', 0, 15, 15.99, 'LinkMaster'); -- Out of Stock Case

-- Insert Stock Transactions
INSERT INTO stock_transactions (item_id, change_type, quantity, reason, timestamp) VALUES
-- Wireless Mouse Initial Stock
('b0f1a1c1-4e2b-4d3a-9c4c-7b8f9e0d1a2b', 'RESTOCK', 50, 'Initial shipment from TechLogics', CURRENT_TIMESTAMP - INTERVAL '5 days'),
-- Office Chair Sales and Restock
('d2f3c3c3-6f4d-6e5c-be6e-9d0f1e2d3c4d', 'RESTOCK', 10, 'Initial inventory', CURRENT_TIMESTAMP - INTERVAL '10 days'),
('d2f3c3c3-6f4d-6e5c-be6e-9d0f1e2d3c4d', 'SALE', -2, 'Customer purchase #1001', CURRENT_TIMESTAMP - INTERVAL '2 days'),
-- Laptop Stand (Low Stock Scenario)
('f4f5e5e5-8b6f-8a7e-df8f-1f2f3e4d5c6f', 'RESTOCK', 10, 'Initial inventory', CURRENT_TIMESTAMP - INTERVAL '7 days'),
('f4f5e5e5-8b6f-8a7e-df8f-1f2f3e4d5c6f', 'SALE', -6, 'Bulk office order', CURRENT_TIMESTAMP - INTERVAL '1 day');
