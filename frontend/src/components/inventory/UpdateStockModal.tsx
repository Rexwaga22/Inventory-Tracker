import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { InventoryItem, StockChangeType } from '@/types';

interface UpdateStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: InventoryItem | null;
  initialAction?: StockChangeType;
  onUpdate: (itemId: string, changeType: StockChangeType, quantity: number, reason: string) => Promise<void>;
}

export function UpdateStockModal({ isOpen, onClose, item, initialAction = 'INCREASE', onUpdate }: UpdateStockModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [action, setAction] = useState<StockChangeType>(initialAction);
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Reset state when opening/closing or changing initial action
  React.useEffect(() => {
    if (isOpen) {
      setAction(initialAction);
      setQuantity('');
      setReason('');
      setError(null);
    }
  }, [isOpen, initialAction]);

  if (!isOpen || !item) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const qty = parseInt(quantity, 10);
    
    if (isNaN(qty) || qty <= 0) {
      setError('Quantity must be a positive number.');
      return;
    }

    if (action === 'DECREASE' && qty > item.stockQuantity) {
      setError(`Cannot decrease stock by ${qty}. Current stock is only ${item.stockQuantity}.`);
      return;
    }

    if (!reason.trim()) {
      setError('A reason for this update is required.');
      return;
    }

    setIsSubmitting(true);
    
    try {
      await onUpdate(item.id, action, qty, reason);
      onClose();
    } catch (err) {
      setError('Failed to update stock. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={onClose}></div>

        {/* This element is to trick the browser into centering the modal contents. */}
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div className="sm:flex sm:items-start">
            <div className={`mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full sm:mx-0 sm:h-10 sm:w-10 ${
                action === 'INCREASE' ? 'bg-indigo-100' : 'bg-red-100'
              }`}>
              {action === 'INCREASE' ? (
                <svg className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
              ) : (
                <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4" />
                </svg>
              )}
            </div>
            <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
              <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                Update Stock for {item.name}
              </h3>
              <div className="mt-2">
                <p className="text-sm text-gray-500">
                  Current Stock: <span className="font-bold text-gray-900">{item.stockQuantity}</span> (SKU: {item.sku})
                </p>
              </div>

              <form id="update-stock-form" onSubmit={handleSubmit} className="mt-5 space-y-4">
                
                {error && (
                  <div className="rounded-md bg-red-50 p-4 border border-red-200">
                    <div className="flex">
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-red-800">{error}</h3>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Action</label>
                  <div className="flex gap-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        className="form-radio h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                        checked={action === 'INCREASE'}
                        onChange={() => setAction('INCREASE')}
                      />
                      <span className="ml-2 text-sm text-gray-700">Add Stock</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        className="form-radio h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                        checked={action === 'DECREASE'}
                        onChange={() => setAction('DECREASE')}
                      />
                      <span className="ml-2 text-sm text-gray-700">Remove Stock</span>
                    </label>
                  </div>
                </div>

                <Input
                  label="Quantity"
                  type="number"
                  min="1"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="e.g. 5"
                />

                <Input
                  label="Reason"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={action === 'INCREASE' ? 'e.g. Restock from supplier' : 'e.g. Sale, Damaged item'}
                />
              </form>
            </div>
          </div>
          <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse gap-3">
            <Button
              type="submit"
              form="update-stock-form"
              className="w-full sm:w-auto"
              variant={action === 'INCREASE' ? 'primary' : 'danger'}
              isLoading={isSubmitting}
            >
              Confirm Update
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="mt-3 w-full sm:mt-0 sm:w-auto"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
