import { InventoryItem, PaginatedResponse, StockChangeType, StockTransaction } from '../types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';
const IS_DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === 'true'; // Controlled by env var for switchable modes

const mockItems: InventoryItem[] = [
  { id: '1', name: 'Wireless Mouse', sku: 'WM-01', category: 'Electronics', stockQuantity: 45, reorderThreshold: 20, unitPrice: 29.99, status: 'Healthy', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: '2', name: 'Mechanical Keyboard', sku: 'MK-02', category: 'Electronics', stockQuantity: 18, reorderThreshold: 20, unitPrice: 89.99, status: 'Low Stock', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: '3', name: 'USB-C Cable', sku: 'USBC-03', category: 'Accessories', stockQuantity: 0, reorderThreshold: 50, unitPrice: 12.99, status: 'Out of Stock', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchWithHandleResponse<T>(url: string, options?: RequestInit): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      // Short timeout for demo mode detection
      signal: AbortSignal.timeout(2000)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(response.status, errorData.message || response.statusText);
    }

    return response.json();
  } catch (error) {
    if (IS_DEMO_MODE) {
      console.warn('API unavailable, using Demo Mode');
      throw error; // Let the service handle the fallback
    }
    throw error;
  }
}

export const inventoryService = {
  // Get all inventory items with optional filtering and pagination
  getItems: async (page = 1, limit = 50, search?: string, category?: string, status?: string): Promise<PaginatedResponse<InventoryItem>> => {
    try {
      if (IS_DEMO_MODE) return inventoryService.fallbackGetItems(page, limit, search, category, status);
      const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
      if (search) params.append('search', search);
      if (category && category !== 'All') params.append('category', category);
      if (status && status !== 'All') params.append('status', status);
      return await fetchWithHandleResponse<PaginatedResponse<InventoryItem>>(`/inventory?${params.toString()}`);
    } catch (e) {
      return inventoryService.fallbackGetItems(page, limit, search, category, status);
    }
  },

  fallbackGetItems: async (page: number, limit: number, search?: string, category?: string, status?: string): Promise<PaginatedResponse<InventoryItem>> => {
    let items = [...mockItems];
    if (typeof window !== 'undefined') {
       const saved = localStorage.getItem('demo_inventory');
       if (saved) items = JSON.parse(saved);
       else localStorage.setItem('demo_inventory', JSON.stringify(items));
    }

    let filtered = items.filter(item => {
      const matchesSearch = !search || item.name.toLowerCase().includes(search.toLowerCase()) || item.sku.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = !category || category === 'All' || item.category === category;
      const matchesStatus = !status || status === 'All' || item.status === status;
      return matchesSearch && matchesCategory && matchesStatus;
    });

    return {
      data: filtered.slice((page -1) * limit, page * limit),
      pagination: {
        totalItems: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
        currentPage: page,
        pageSize: limit
      }
    };
  },

  // Get a specific item by ID
  getItemById: async (id: string): Promise<InventoryItem> => {
    try {
      return await fetchWithHandleResponse<InventoryItem>(`/inventory/${id}`);
    } catch (e) {
      const saved = localStorage.getItem('demo_inventory');
      const items = JSON.parse(saved || '[]');
      return items.find((i: InventoryItem) => i.id === id);
    }
  },

  // Create a new inventory item
  createItem: async (itemData: Partial<InventoryItem>): Promise<InventoryItem> => {
    try {
      if (IS_DEMO_MODE) throw new Error('Demo');
      return await fetchWithHandleResponse<InventoryItem>('/inventory', {
        method: 'POST',
        body: JSON.stringify(itemData),
      });
    } catch (e) {
      const items = JSON.parse(localStorage.getItem('demo_inventory') || '[]');
      const newItem = {
        ...itemData,
        id: Math.random().toString(36).substr(2, 9),
        status: (itemData.stockQuantity || 0) === 0 ? 'Out of Stock' : (itemData.stockQuantity || 0) <= (itemData.reorderThreshold || 0) ? 'Low Stock' : 'Healthy',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } as InventoryItem;
      items.push(newItem);
      localStorage.setItem('demo_inventory', JSON.stringify(items));
      return newItem;
    }
  },

  // Update stock level for an item
  updateStock: async (id: string, changeType: StockChangeType, quantity: number, reason: string): Promise<InventoryItem> => {
    try {
      if (IS_DEMO_MODE) throw new Error('Demo');
      return await fetchWithHandleResponse<InventoryItem>(`/inventory/${id}/stock`, {
        method: 'PUT',
        body: JSON.stringify({ changeType, quantity, reason }),
      });
    } catch (e) {
      const saved = localStorage.getItem('demo_inventory');
      const items = JSON.parse(saved || '[]');
      const itemIndex = items.findIndex((i: InventoryItem) => i.id === id);
      if (itemIndex > -1) {
        const item = items[itemIndex];
        const newQty = changeType === 'INCREASE' ? item.stockQuantity + quantity : item.stockQuantity - quantity;
        item.stockQuantity = Math.max(0, newQty);
        item.status = item.stockQuantity === 0 ? 'Out of Stock' : item.stockQuantity <= item.reorderThreshold ? 'Low Stock' : 'Healthy';
        item.updatedAt = new Date().toISOString();
        localStorage.setItem('demo_inventory', JSON.stringify(items));
        return item;
      }
      throw new Error('Item not found');
    }
  },

  // Get transaction history for an item
  getItemTransactions: async (id: string, page = 1, limit = 20): Promise<PaginatedResponse<StockTransaction>> => {
    return { data: [], pagination: { totalItems: 0, totalPages: 0, currentPage: 1, pageSize: 20 } };
  },
};
