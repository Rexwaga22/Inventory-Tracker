import db from '../db/index.js';

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  stock_quantity: number;
  reorder_threshold: number;
  unit_price: number;
  supplier: string;
  created_at: string;
  updated_at: string;
  status?: string;
}

export const inventoryService = {
  async getItems(page = 1, limit = 50, search?: string, category?: string, status?: string) {
    const offset = (page - 1) * limit;
    let query = `
      SELECT 
        id, name, sku, category, 
        stock_quantity as "stockQuantity", 
        reorder_threshold as "reorderThreshold", 
        unit_price as "unitPrice", 
        supplier, 
        created_at as "createdAt", 
        updated_at as "updatedAt",
        CASE 
          WHEN stock_quantity = 0 THEN 'Out of Stock'
          WHEN stock_quantity <= reorder_threshold THEN 'Low Stock'
          ELSE 'Healthy'
        END as status
      FROM inventory_items
      WHERE 1=1
    `;
    const params: any[] = [];

    if (search) {
      params.push(`%${search}%`);
      query += ` AND (name ILIKE $${params.length} OR sku ILIKE $${params.length})`;
    }

    if (category && category !== 'All') {
      params.push(category);
      query += ` AND category = $${params.length}`;
    }

    if (status && status !== 'All') {
      if (status === 'Out of Stock') {
        query += ` AND stock_quantity = 0`;
      } else if (status === 'Low Stock') {
        query += ` AND stock_quantity > 0 AND stock_quantity <= reorder_threshold`;
      } else if (status === 'Healthy') {
        query += ` AND stock_quantity > reorder_threshold`;
      }
    }

    const countQuery = `SELECT COUNT(*) FROM inventory_items WHERE 1=1 ${query.split('WHERE 1=1')[1].split('ORDER BY')[0]}`;
    const countRes = await db.query(countQuery, params);
    const total = parseInt(countRes.rows[0].count);

    query += ` ORDER BY updated_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const res = await db.query(query, params);

    return {
      data: res.rows,
      pagination: {
        totalItems: total,
        currentPage: page,
        pageSize: limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  async getItemById(id: string) {
    const query = `
      SELECT 
        id, name, sku, category, 
        stock_quantity as "stockQuantity", 
        reorder_threshold as "reorderThreshold", 
        unit_price as "unitPrice", 
        supplier, 
        created_at as "createdAt", 
        updated_at as "updatedAt",
        CASE 
          WHEN stock_quantity = 0 THEN 'Out of Stock'
          WHEN stock_quantity <= reorder_threshold THEN 'Low Stock'
          ELSE 'Healthy'
        END as status
      FROM inventory_items 
      WHERE id = $1
    `;
    const res = await db.query(query, [id]);
    return res.rows[0];
  },

  async createItem(itemData: Partial<InventoryItem>) {
    const { name, sku, category, stockQuantity, reorderThreshold, unitPrice, supplier } = itemData as any;
    const query = `
      INSERT INTO inventory_items (name, sku, category, stock_quantity, reorder_threshold, unit_price, supplier)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING 
        id, name, sku, category, 
        stock_quantity as "stockQuantity", 
        reorder_threshold as "reorderThreshold", 
        unit_price as "unitPrice", 
        supplier, 
        created_at as "createdAt", 
        updated_at as "updatedAt"
    `;
    const res = await db.query(query, [name, sku, category, stockQuantity || 0, reorderThreshold || 0, unitPrice, supplier]);
    return res.rows[0];
  },

  async updateStock(id: string, changeType: 'INCREASE' | 'DECREASE', quantity: number, reason: string) {
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      const itemRes = await client.query('SELECT stock_quantity, reorder_threshold FROM inventory_items WHERE id = $1 FOR UPDATE', [id]);
      if (itemRes.rows.length === 0) throw new Error('Item not found');
      
      const item = itemRes.rows[0];
      const newQuantity = changeType === 'INCREASE' 
        ? item.stock_quantity + quantity 
        : item.stock_quantity - quantity;

      if (newQuantity < 0) throw new Error('Stock quantity cannot be negative');

      const updateRes = await client.query(
        `UPDATE inventory_items 
         SET stock_quantity = $1 
         WHERE id = $2 
         RETURNING 
           id, name, sku, category, 
           stock_quantity as "stockQuantity", 
           reorder_threshold as "reorderThreshold", 
           unit_price as "unitPrice", 
           supplier, 
           created_at as "createdAt", 
           updated_at as "updatedAt"`,
        [newQuantity, id]
      );

      await client.query(
        'INSERT INTO stock_transactions (item_id, change_type, quantity, reason) VALUES ($1, $2, $3, $4)',
        [id, changeType, quantity, reason]
      );

      await client.query('COMMIT');
      return updateRes.rows[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  async getTransactions(itemId: string, page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    const query = `
      SELECT 
        id, item_id as "itemId", 
        change_type as "changeType", 
        quantity, reason, 
        timestamp as "createdAt"
      FROM stock_transactions 
      WHERE item_id = $1 
      ORDER BY timestamp DESC 
      LIMIT $2 OFFSET $3
    `;
    const res = await db.query(query, [itemId, limit, offset]);
    
    const countRes = await db.query('SELECT COUNT(*) FROM stock_transactions WHERE item_id = $1', [itemId]);
    const total = parseInt(countRes.rows[0].count);

    return {
      data: res.rows,
      pagination: {
        totalItems: total,
        currentPage: page,
        pageSize: limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
};
