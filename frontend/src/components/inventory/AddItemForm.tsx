import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { InventoryItem } from '@/types';

interface AddItemFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (itemData: Partial<InventoryItem>) => Promise<void>;
}

export function AddItemForm({ isOpen, onClose, onSave }: AddItemFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    stockQuantity: '',
    reorderThreshold: '',
    unitPrice: '',
    supplierName: '',
  });

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await onSave({
        name: formData.name,
        sku: formData.sku,
        category: formData.category,
        stockQuantity: parseInt(formData.stockQuantity, 10),
        reorderThreshold: parseInt(formData.reorderThreshold, 10),
        unitPrice: parseFloat(formData.unitPrice),
        supplierName: formData.supplierName || undefined,
      });
      onClose();
    } catch (error) {
      console.error('Failed to save item', error);
      // Let the parent component handle error display
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 overflow-hidden z-50">
      <div className="absolute inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-md transform transition ease-in-out duration-500 sm:duration-700">
          <div className="h-full divide-y divide-gray-200 flex flex-col bg-white shadow-xl">
            <div className="min-h-0 flex-1 flex flex-col py-6 overflow-y-scroll">
              <div className="px-4 sm:px-6">
                <div className="flex items-start justify-between">
                  <h2 className="text-lg font-medium text-gray-900" id="slide-over-title">
                    Add New Inventory Item
                  </h2>
                  <div className="ml-3 h-7 flex items-center">
                    <button
                      type="button"
                      className="bg-white rounded-md text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      onClick={onClose}
                    >
                      <span className="sr-only">Close panel</span>
                      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
              <div className="mt-6 relative flex-1 px-4 sm:px-6">
                <form id="add-item-form" onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-4">Basic Information</h3>
                    <div className="space-y-4">
                      <Input
                        label="Item Name"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="e.g. Wireless Mouse"
                      />
                      <Input
                        label="SKU"
                        name="sku"
                        required
                        value={formData.sku}
                        onChange={handleChange}
                        placeholder="e.g. WM-01"
                      />
                      <Input
                        label="Category"
                        name="category"
                        required
                        value={formData.category}
                        onChange={handleChange}
                        placeholder="e.g. Electronics"
                      />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-gray-200">
                    <h3 className="text-sm font-medium text-gray-900 mb-4">Stock Details</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        label="Initial Quantity"
                        name="stockQuantity"
                        type="number"
                        min="0"
                        required
                        value={formData.stockQuantity}
                        onChange={handleChange}
                      />
                      <Input
                        label="Reorder Threshold"
                        name="reorderThreshold"
                        type="number"
                        min="0"
                        required
                        value={formData.reorderThreshold}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-gray-200">
                    <h3 className="text-sm font-medium text-gray-900 mb-4">Pricing & Supply</h3>
                    <div className="space-y-4">
                      <Input
                        label="Unit Price ($)"
                        name="unitPrice"
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        value={formData.unitPrice}
                        onChange={handleChange}
                      />
                      <Input
                        label="Supplier Name"
                        name="supplierName"
                        value={formData.supplierName}
                        onChange={handleChange}
                        placeholder="Optional"
                      />
                    </div>
                  </div>
                </form>
              </div>
            </div>
            <div className="flex-shrink-0 px-4 py-4 flex justify-end gap-3">
              <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" form="add-item-form" isLoading={isSubmitting}>
                Save Item
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
