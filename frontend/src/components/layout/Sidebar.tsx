'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';

const navigation = [
  { name: 'Dashboard', href: '/' },
  { name: 'Inventory List', href: '/inventory' },
  { name: 'Activity Log', href: '/activity' },
  { name: 'Settings', href: '/settings' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-64 flex-col border-r border-gray-200 bg-white">
      <div className="flex h-16 flex-shrink-0 items-center px-6 border-b border-gray-200">
        <h1 className="text-xl font-bold text-indigo-600">Inventory Tracker</h1>
      </div>
      <div className="flex flex-1 flex-col overflow-y-auto pt-5 pb-4">
        <nav className="flex-1 space-y-1 bg-white px-2" aria-label="Sidebar">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`group flex items-center px-4 py-3 text-sm font-medium rounded-md transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
