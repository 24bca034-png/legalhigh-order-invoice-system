import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, CheckCircle2, IndianRupee, ArrowRight, Briefcase, ShoppingCart } from 'lucide-react';
import { api } from '../../api/client';
import { Order } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';

export function ClientDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders')
      .then((res) => setOrders(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) =>
    ['PENDING', 'CONFIRMED', 'PROCESSING'].includes(o.status)
  ).length;
  const completedOrders = orders.filter((o) => o.status === 'COMPLETED').length;
  const totalSpending = orders
    .filter((o) => !['CANCELLED', 'REFUNDED'].includes(o.status))
    .reduce((sum, o) => sum + Number(o.grandTotal), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-brand text-2xl sm:text-3xl font-bold">Client Dashboard</h1>
          <p className="text-sm text-slate-600">Overview of your legal engagements and billing</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/client/services"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#142B4A] hover:bg-[#243F63] text-white text-sm font-semibold"
          >
            <Briefcase className="w-4 h-4" aria-hidden="true" />
            Browse Services
          </Link>
          <Link
            to="/client/cart"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C6A15B] hover:bg-[#b5904c] text-[#142B4A] text-sm font-semibold"
          >
            <ShoppingCart className="w-4 h-4" aria-hidden="true" />
            View Cart
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Orders', value: totalOrders, icon: FileText, color: 'text-[#142B4A]' },
          { label: 'Active / Pending', value: pendingOrders, icon: Clock, color: 'text-amber-700' },
          { label: 'Completed', value: completedOrders, icon: CheckCircle2, color: 'text-[#198754]' },
          {
            label: 'Total Spending',
            value: `INR ${totalSpending.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
            icon: IndianRupee,
            color: 'text-[#243F63]',
          },
        ].map((card) => (
          <div key={card.label} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {card.label}
              </span>
              <card.icon className={`w-5 h-5 ${card.color}`} aria-hidden="true" />
            </div>
            <p className={`text-2xl font-bold ${card.color}`}>{loading ? '...' : card.value}</p>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-bold">Recent Orders</h2>
          <Link
            to="/client/orders"
            className="text-sm font-semibold text-[#243F63] hover:text-[#C6A15B] inline-flex items-center gap-1"
          >
            View All <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No orders yet.{' '}
            <Link to="/client/services" className="text-[#142B4A] font-semibold underline">
              Browse legal services
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 uppercase text-xs">
                <tr>
                  <th className="px-6 py-3">Order #</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {orders.slice(0, 5).map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3 font-semibold">{order.orderNumber}</td>
                    <td className="px-6 py-3 text-slate-600">
                      {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-6 py-3 font-medium">
                      INR {Number(order.grandTotal).toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-6 py-3 text-right">
                      <Link
                        to={`/client/orders/${order.id}`}
                        className="text-[#243F63] hover:text-[#C6A15B] font-semibold"
                      >
                        Details
                      </Link>
                    </td>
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
