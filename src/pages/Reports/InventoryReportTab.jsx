import { useEffect, useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import Table from '../../components/Table';
import { getInventoryReport, exportInventoryReport } from '../../api/dashboardApi';
import { useToast } from '../../hooks/useToast';
import { formatCurrency } from '../../utils/formatters';
import { downloadBlob } from '../../utils/download';

export default function InventoryReportTab() {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    setLoading(true);
    getInventoryReport()
      .then(({ data }) => setRows(data.data || []))
      .catch(() => toast.error('Failed to load inventory report.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleExport = async () => {
    setExporting(true);
    try {
      const response = await exportInventoryReport();
      downloadBlob(response.data, `inventory-report-${Date.now()}.xlsx`);
      toast.success('Inventory report downloaded.');
    } catch {
      toast.error('Failed to export inventory report.');
    } finally {
      setExporting(false);
    }
  };

  const totalValue = rows.reduce((sum, r) => sum + (r.stockValue || 0), 0);

  const columns = [
    { key: 'sku', header: 'SKU' },
    { key: 'productName', header: 'Product' },
    { key: 'category', header: 'Category' },
    { key: 'stockQuantity', header: 'Stock Qty' },
    { key: 'costPrice', header: 'Cost Price', render: (r) => formatCurrency(r.costPrice) },
    { key: 'stockValue', header: 'Stock Value', render: (r) => formatCurrency(r.stockValue) },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Total inventory value: <span className="font-semibold text-gray-800">{formatCurrency(totalValue)}</span>
        </p>
        <button
          onClick={handleExport}
          disabled={exporting}
          className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {exporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
          Export to Excel
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <Table
          columns={columns}
          data={rows}
          loading={loading}
          emptyMessage="No inventory data available."
        />
      </div>
    </div>
  );
}
