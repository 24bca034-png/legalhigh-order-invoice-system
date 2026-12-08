import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Download } from 'lucide-react';
import { api } from '../../api/client';
import { Order } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';

export function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders')
      .then((res) => setOrders(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  const handleDownloadPdf = (invoiceId: number) => {
    const token = localStorage.getItem('legalhigh_token');
    window.open(`/api/invoices/${invoiceId}/pdf?token=${token}`, '_blank');
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif-brand text-2xl sm:text-3xl font-bold">My Orders</h1>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading your orders...</div>
        ) : orders.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            You have not placed any orders yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 uppercase text-xs">
                <tr>
                  <th className="px-6 py-3">Order ID</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Total Amount</th>
                  <th className="px-6 py-3">Payment</th>
                  <th className="px-6 py-3">Order Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3 font-semibold">{order.orderNumber}</td>
                    <td className="px-6 py-3 text-slate-600">
                      {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-6 py-3 font-medium">
                      INR {Number(order.grandTotal).toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-3">
                      <StatusBadge status={order.paymentStatus} />
                    </td>
                    <td className="px-6 py-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-6 py-3 text-right space-x-3">
                      <Link
                        to={`/client/orders/${order.id}`}
                        className="inline-flex items-center gap-1 text-[#243F63] hover:text-[#C6A15B] font-semibold"
                      >
                        <FileText className="w-4 h-4" aria-hidden="true" />
                        Details
                      </Link>
                      {order.invoice && (
                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(order.invoice!.id)}
                          className="inline-flex items-center gap-1 text-[#142B4A] hover:text-[#C6A15B] font-semibold"
                        >
                          <Download className="w-4 h-4" aria-hidden="true" />
                          PDF
                        </button>
                      )}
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
