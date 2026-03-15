import React from 'react';

interface SummaryCardProps {
  title: string;
  value: string | number;
  type: 'total' | 'low-stock' | 'out-of-stock';
}

export function SummaryCard({ title, value, type }: SummaryCardProps) {
  const getStyles = () => {
    switch (type) {
      case 'total':
        return 'bg-white border-gray-200';
      case 'low-stock':
        return 'bg-yellow-50 border-yellow-200 shadow-sm';
      case 'out-of-stock':
        return 'bg-red-50 border-red-200 shadow-sm';
      default:
        return 'bg-white border-gray-200';
    }
  };

  const getTextColor = () => {
    switch (type) {
      case 'low-stock':
        return 'text-yellow-800';
      case 'out-of-stock':
        return 'text-red-800';
      default:
        return 'text-gray-900';
    }
  };

  const getTitleColor = () => {
    switch (type) {
      case 'low-stock':
        return 'text-yellow-600';
      case 'out-of-stock':
        return 'text-red-600';
      default:
        return 'text-gray-500';
    }
  };

  return (
    <div className={`overflow-hidden rounded-lg border ${getStyles()}`}>
      <div className="p-5">
        <div className="flex items-center">
          <div className="w-0 flex-1">
            <dl>
              <dt className={`truncate text-sm font-medium ${getTitleColor()}`}>
                {title}
              </dt>
              <dd>
                <div className={`text-3xl font-semibold mt-1 ${getTextColor()}`}>
                  {value}
                </div>
              </dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}

interface DashboardSummaryProps {
  totalItems: number;
  lowStockItems: number;
  outOfStockItems: number;
}

export function DashboardSummary({
  totalItems,
  lowStockItems,
  outOfStockItems,
}: DashboardSummaryProps) {
  return (
    <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
      <SummaryCard title="Total Items" value={totalItems} type="total" />
      <SummaryCard title="Low Stock Items" value={lowStockItems} type="low-stock" />
      <SummaryCard title="Out of Stock Items" value={outOfStockItems} type="out-of-stock" />
    </div>
  );
}
