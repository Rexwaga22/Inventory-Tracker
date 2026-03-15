'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { DashboardSummary } from '@/components/inventory/SummaryCards';
import { FilterBar } from '@/components/inventory/FilterBar';
import { InventoryTable } from '@/components/inventory/InventoryTable';
import { AddItemForm } from '@/components/inventory/AddItemForm';
import { UpdateStockModal } from '@/components/inventory/UpdateStockModal';
import { InventoryItem, StockChangeType } from '@/types';
import { inventoryService } from '@/services/api';

export default function Home() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filtering and Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  
  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [updateModalConfig, setUpdateModalConfig] = useState<{
    isOpen: boolean;
    item: InventoryItem | null;
    action: StockChangeType;
  }>({
    isOpen: false,
    item: null,
    action: 'INCREASE',
  });

  // Calculate distinct categories from items for the filter
  const categories = useMemo(() => {
    const cats = new Set(items.map((i) => i.category));
    return Array.from(cats);
  }, [items]);

  // Derived state for dashboard summary
  const summary = useMemo(() => {
    return items.reduce(
      (acc, item) => {
        acc.total++;
        if (item.status === 'Low Stock') acc.lowStock++;
        if (item.status === 'Out of Stock') acc.outOfStock++;
        return acc;
      },
      { total: 0, lowStock: 0, outOfStock: 0 }
    );
  }, [items]);

  // Client-side filtering
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.sku.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesStatus = selectedStatus === 'All' || item.status === selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [items, searchQuery, selectedCategory, selectedStatus]);

  // Fetch initial data
  useEffect(() => {
    const fetchInventory = async () => {
      try {
        setIsLoading(true);
        const response = await inventoryService.getItems(1, 100, searchQuery, selectedCategory, selectedStatus);
        setItems(response.data);
      } catch (error) {
        console.error('Failed to fetch inventory', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInventory();
  }, [searchQuery, selectedCategory, selectedStatus]);

  const handleAddItem = async (itemData: Partial<InventoryItem>) => {
    try {
      const newItem = await inventoryService.createItem(itemData);
      setItems((prev) => [newItem, ...prev]);
      setIsAddModalOpen(false);
    } catch (error) {
      console.error('Failed to create item', error);
      throw error;
    }
  };

  const handleUpdateStock = async (itemId: string, changeType: StockChangeType, quantity: number, reason: string) => {
    try {
      const updatedItem = await inventoryService.updateStock(itemId, changeType, quantity, reason);
      
      setItems((prev) =>
        prev.map((item) => (item.id === itemId ? updatedItem : item))
      );
      setUpdateModalConfig((prev) => ({ ...prev, isOpen: false }));
    } catch (error) {
      console.error('Failed to update stock', error);
      throw error;
    }
  };

  const openUpdateModal = (item: InventoryItem, action: StockChangeType) => {
    setUpdateModalConfig({ isOpen: true, item, action });
  };

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Inventory Dashboard</h1>
        <p className="mt-2 text-sm text-gray-700">
          Overview of your store's items, current stock levels, and items requiring attention.
        </p>
      </div>

      <DashboardSummary
        totalItems={summary.total}
        lowStockItems={summary.lowStock}
        outOfStockItems={summary.outOfStock}
      />

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-8">
        <FilterBar
          categories={categories}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          onAddClick={() => setIsAddModalOpen(true)}
        />
        
        {/* Search input for testing client-side filtering since Header is outside this component */}
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex sm:hidden">
            <input
              type="text"
              placeholder="Search by name or SKU..."
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-3 py-2"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
        </div>

        <div className="p-0">
          {isLoading ? (
            <div className="flex justify-center items-center h-64 text-gray-500">
              <svg className="animate-spin -ml-1 mr-3 h-8 w-8 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Loading inventory...
            </div>
          ) : (
            <InventoryTable
              items={filteredItems}
              onUpdateStock={openUpdateModal}
            />
          )}
        </div>
      </div>

      <AddItemForm
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleAddItem}
      />

      <UpdateStockModal
        isOpen={updateModalConfig.isOpen}
        onClose={() => setUpdateModalConfig((prev) => ({ ...prev, isOpen: false }))}
        item={updateModalConfig.item}
        initialAction={updateModalConfig.action}
        onUpdate={handleUpdateStock}
      />
    </div>
  );
}
