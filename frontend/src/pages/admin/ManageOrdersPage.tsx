import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { Order, OrderStatus } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';

const STATUS_OPTIONS: OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'COMPLETED',
  'CANCELLED',
];

export function ManageOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const load = () => {
    api
      .get('/orders', {
        params: { search: search || undefined, status: statusFilter || undefined },
      })
      .then((res) => setOrders(res.data.data || []));
  };

  useEffect(() => {
    load();
  }, [search, statusFilter]);

  const handleStatusChange = async (orderId: number, status: OrderStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      showToast(`Order status updated to ${status}.`);
      load();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Invalid status transition.';
      showToast(msg, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif-brand text-2xl sm:text-3xl font-bold">Manage Orders</h1>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search order # or client..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <select
          aria-label="Filter orders by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-6 py-3">Order #</th>
              <th className="px-6 py-3">Client</th>
              <th className="px-6 py-3">Amount</th>
              <th className="px-6 py-3">Current Status</th>
              <th className="px-6 py-3">Update Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="px-6 py-3 font-semibold">{o.orderNumber}</td>
                <td className="px-6 py-3">
                  <div>{o.billingName}</div>
                  <div className="text-xs text-slate-500">{o.billingEmail}</div>
                </td>
                <td className="px-6 py-3">INR {Number(o.grandTotal).toLocaleString('en-IN')}</td>
                <td className="px-6 py-3">
                  <StatusBadge status={o.status} />
                </td>
                <td className="px-6 py-3">
                  <select
                    aria-label={`Update status for ${o.orderNumber}`}
                    value={o.status}
                    onChange={(e) => handleStatusChange(o.id, e.target.value as OrderStatus)}
                    className="px-2.5 py-1.5 rounded border border-slate-300 text-xs bg-white"
                  >
                    <option value={o.status}>{o.status}</option>
                    {STATUS_OPTIONS.filter((s) => s !== o.status).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
