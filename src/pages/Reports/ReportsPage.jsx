import { useState } from 'react';
import InventoryReportTab from './InventoryReportTab';
import SupplierReportTab from './SupplierReportTab';

const TABS = [
  { key: 'inventory', label: 'Inventory Report' },
  { key: 'suppliers', label: 'Supplier Report' },
];

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState('inventory');

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Reports</h1>
        <p className="text-sm text-gray-500">Inventory valuation and supplier performance.</p>
      </div>

      <div className="flex gap-1 border-b border-gray-200">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 text-sm font-medium transition ${
              activeTab === tab.key
                ? 'border-b-2 border-primary-600 text-primary-700'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'inventory' ? <InventoryReportTab /> : <SupplierReportTab />}
    </div>
  );
}
