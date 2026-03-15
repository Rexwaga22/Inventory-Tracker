export interface InventoryItem {
  id: string; // Assuming UUID from Postgres
  sku: string;
  name: string;
  category: string;
  description?: string;
  stockQuantity: number;
  reorderThreshold: number;
  unitPrice: number;
  supplierName?: string;
  status: 'Healthy' | 'Low Stock' | 'Out of Stock'; // Computed frontend status
  createdAt: string;
  updatedAt: string;
}

export type StockChangeType = 'INCREASE' | 'DECREASE';

export interface StockTransaction {
  id: string;
  itemId: string;
  changeType: StockChangeType;
  quantity: number;
  reason: string;
  previousStock: number;
  newStock: number;
  createdAt: string;
}

// API Response Models for Pagination
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };
}
