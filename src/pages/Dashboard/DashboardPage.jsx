import { useEffect, useState } from 'react';
import {
  Package,
  FolderTree,
  Truck,
  DollarSign,
  Wallet,
  AlertTriangle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  getDashboardSummary,
  getPurchasesChart,
  getSalesChart,
} from '../../api/dashboardApi';
import { formatCurrency } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';

const KPI_DEFS = [
  { key: 'totalProducts', label: 'Total Products', icon: Package, kind: 'count' },
  { key: 'totalCategories', label: 'Total Categories', icon: FolderTree, kind: 'count' },
  { key: 'totalSuppliers', label: 'Total Suppliers', icon: Truck, kind: 'count' },
  { key: 'todaysSales', label: "Today's Sales", icon: DollarSign, kind: 'currency' },
  { key: 'currentInventoryValue', label: 'Inventory Value', icon: Wallet, kind: 'currency' },
  { key: 'lowStockCount', label: 'Low Stock Items', icon: AlertTriangle, kind: 'alert' },
];

const CHART_COLORS = { sales: '#2a78d6', purchases: '#eb6834' };
const CHROME = {
  grid: '#e1e0d9',
  axis: '#c3c2b7',
  mutedText: '#898781',
  surface: '#fcfcfb',
  primaryText: '#0b0b0b',
};

function KpiCard({ def, value }) {
  const Icon = def.icon;
  const isAlert = def.kind === 'alert' && value > 0;
  const display = def.kind === 'currency' ? formatCurrency(value) : value ?? 0;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{def.label}</p>
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-lg ${
            isAlert ? 'bg-red-50 text-red-500' : 'bg-primary-50 text-primary-600'
          }`}
        >
          <Icon size={18} />
        </div>
      </div>
      <p
        className={`mt-3 text-2xl font-bold ${isAlert ? 'text-red-600' : 'text-gray-900'}`}
      >
        {display}
      </p>
    </div>
  );
}

function KpiSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="h-4 w-24 rounded bg-gray-200" />
        <div className="h-9 w-9 rounded-lg bg-gray-200" />
      </div>
      <div className="mt-3 h-7 w-16 rounded bg-gray-200" />
    </div>
  );
}

function ChartTooltip({ active, payload, label, color }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm shadow-md">
      <p className="font-medium text-gray-700">{label}</p>
      <p style={{ color }}>{formatCurrency(payload[0].value)}</p>
    </div>
  );
}

function MonthlyChart({ title, data, color, loading }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-sm font-semibold text-gray-800">{title}</h2>
      {loading ? (
        <div className="h-64 animate-pulse rounded-lg bg-gray-100" />
      ) : data.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-gray-400">
          No data available.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={CHROME.grid} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={{ stroke: CHROME.axis }}
              tick={{ fill: CHROME.mutedText, fontSize: 12 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: CHROME.mutedText, fontSize: 12 }}
              width={48}
              tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)}
            />
            <Tooltip
              cursor={{ fill: 'rgba(0,0,0,0.03)' }}
              content={<ChartTooltip color={color} />}
            />
            <Bar dataKey="total" fill={color} radius={[4, 4, 0, 0]} maxBarSize={40} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const toast = useToast();
  const [summary, setSummary] = useState(null);
  const [salesData, setSalesData] = useState([]);
  const [purchasesData, setPurchasesData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      const results = await Promise.allSettled([
        getDashboardSummary(),
        getSalesChart(),
        getPurchasesChart(),
      ]);

      if (cancelled) return;

      const [summaryRes, salesRes, purchasesRes] = results;

      if (summaryRes.status === 'fulfilled') {
        setSummary(summaryRes.value.data.data);
      } else {
        toast.error('Failed to load dashboard summary.');
      }

      if (salesRes.status === 'fulfilled') {
        setSalesData(salesRes.value.data.data || []);
      } else {
        toast.error('Failed to load sales chart.');
      }

      if (purchasesRes.status === 'fulfilled') {
        setPurchasesData(purchasesRes.value.data.data || []);
      } else {
        toast.error('Failed to load purchases chart.');
      }

      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lowStockProducts = summary?.lowStockProducts || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">Overview of your inventory operations.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading
          ? KPI_DEFS.map((def) => <KpiSkeleton key={def.key} />)
          : KPI_DEFS.map((def) => (
              <KpiCard key={def.key} def={def} value={summary?.[def.key]} />
            ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <MonthlyChart
          title="Monthly Sales"
          data={salesData}
          color={CHART_COLORS.sales}
          loading={loading}
        />
        <MonthlyChart
          title="Monthly Purchases"
          data={purchasesData}
          color={CHART_COLORS.purchases}
          loading={loading}
        />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-gray-800">Low Stock Products</h2>
        {loading ? (
          <div className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-10 animate-pulse rounded bg-gray-100" />
            ))}
          </div>
        ) : lowStockProducts.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-400">
            All products are above their minimum stock level.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                  <th className="py-2 pr-4">SKU</th>
                  <th className="py-2 pr-4">Product</th>
                  <th className="py-2 pr-4">Current Stock</th>
                  <th className="py-2 pr-4">Minimum Stock</th>
                </tr>
              </thead>
              <tbody>
                {lowStockProducts.map((p, idx) => (
                  <tr
                    key={p.sku ?? idx}
                    className={idx % 2 === 1 ? 'bg-gray-50' : ''}
                  >
                    <td className="py-2 pr-4 text-gray-600">{p.sku}</td>
                    <td className="py-2 pr-4 font-medium text-gray-800">
                      {p.productName}
                    </td>
                    <td className="py-2 pr-4 font-semibold text-red-600">
                      {p.stockQuantity ?? p.currentStock}
                    </td>
                    <td className="py-2 pr-4 text-gray-500">{p.minimumStock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
