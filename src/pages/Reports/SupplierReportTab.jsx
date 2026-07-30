import { useEffect, useState } from 'react';
import Table from '../../components/Table';
import { getSupplierReport } from '../../api/dashboardApi';
import { useToast } from '../../hooks/useToast';
import { formatCurrency } from '../../utils/formatters';

export default function SupplierReportTab() {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getSupplierReport()
      .then(({ data }) => setRows(data.data || []))
      .catch(() => toast.error('Failed to load supplier report.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const columns = [
    { key: 'companyName', header: 'Company' },
    { key: 'contactPerson', header: 'Contact' },
    { key: 'phone', header: 'Phone' },
    { key: 'totalPurchaseOrders', header: 'Purchase Orders' },
    {
      key: 'totalPurchaseAmount',
      header: 'Total Purchased',
      render: (r) => formatCurrency(r.totalPurchaseAmount),
    },
    {
      key: 'active',
      header: 'Status',
      render: (r) => (
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
            r.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
          }`}
        >
          {r.active ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ];

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
      <Table
        columns={columns}
        data={rows}
        loading={loading}
        keyField="supplierId"
        emptyMessage="No supplier data available."
      />
    </div>
  );
}
