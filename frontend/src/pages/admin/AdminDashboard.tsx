import { useEffect, useState } from 'react';
import { IndianRupee, FileText, Clock, CheckCircle2, Users, RotateCcw } from 'lucide-react';
import { api } from '../../api/client';
import { StatusBadge } from '../../components/StatusBadge';

interface DashboardData {
  totalRevenue: string;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalClients: number;
  pendingRefunds: number;
  monthlyRevenue: Array<{ month: string; revenue: number }>;
  recentTransactions: Array<{
    id: number;
    orderNumber: string;
    billingName: string;
    grandTotal: string;
    status: string;
    paymentStatus: string;
    createdAt: string;
  }>;
}

export function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-sm text-slate-500">Loading dashboard...</div>;
  if (!data) return null;

  const maxRev = Math.max(1, ...data.monthlyRevenue.map((m) => m.revenue));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-brand text-2xl sm:text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-sm text-slate-600">Firm-wide revenue, orders, clients, and refund metrics</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          {
            label: 'Total Revenue',
            value: `INR ${Number(data.totalRevenue).toLocaleString('en-IN')}`,
            icon: IndianRupee,
          },
          { label: 'Total Orders', value: data.totalOrders, icon: FileText },
          { label: 'Pending Orders', value: data.pendingOrders, icon: Clock },
          { label: 'Completed Orders', value: data.completedOrders, icon: CheckCircle2 },
          { label: 'Total Clients', value: data.totalClients, icon: Users },
          { label: 'Pending Refunds', value: data.pendingRefunds, icon: RotateCcw },
        ].map((c) => (
          <div key={c.label} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {c.label}
              </span>
              <c.icon className="w-5 h-5 text-[#C6A15B]" aria-hidden="true" />
            </div>
            <p className="text-2xl font-bold text-[#142B4A]">{c.value}</p>
          </div>
        ))}
      </div>

      {/* Monthly Revenue Chart */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h2 className="text-lg font-bold mb-4">Monthly Revenue (INR)</h2>
        {data.monthlyRevenue.length === 0 ? (
          <p className="text-sm text-slate-500">No revenue data yet.</p>
        ) : (
          <div className="flex items-end gap-4 h-44 pt-4">
            {data.monthlyRevenue.map((m) => (
              <div key={m.month} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-xs font-semibold text-slate-600">
                  {m.revenue.toLocaleString('en-IN')}
                </span>
                <div
                  className="w-full max-w-[56px] bg-[#142B4A] rounded-t-md"
                  style={{ height: `${Math.max(12, (m.revenue / maxRev) * 120)}px` }}
                />
                <span className="text-xs text-slate-500">{m.month}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 font-bold">Recent Transactions</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
              <tr>
                <th className="px-6 py-3">Order #</th>
                <th className="px-6 py-3">Client</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.recentTransactions.map((tx) => (
                <tr key={tx.id}>
                  <td className="px-6 py-3 font-semibold">{tx.orderNumber}</td>
                  <td className="px-6 py-3">{tx.billingName}</td>
                  <td className="px-6 py-3">INR {Number(tx.grandTotal).toLocaleString('en-IN')}</td>
                  <td className="px-6 py-3">
                    <StatusBadge status={tx.status} />
                  </td>
                  <td className="px-6 py-3 text-slate-500">
                    {new Date(tx.createdAt).toLocaleDateString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
