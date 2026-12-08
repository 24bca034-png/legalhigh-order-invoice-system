import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Receipt, RotateCcw } from 'lucide-react';
import { api } from '../../api/client';
import { Order } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';

export function OrderDetailsPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRefundForm, setShowRefundForm] = useState(false);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadOrder = () => {
    api
      .get(`/orders/${id}`)
      .then((res) => {
        setOrder(res.data.data);
        setRefundAmount(res.data.data.grandTotal);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  const handleRefundSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/refunds', {
        orderId: Number(id),
        requestedAmount: Number(refundAmount),
        reason: refundReason,
      });
      showToast('Refund request submitted.');
      setShowRefundForm(false);
      loadOrder();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to submit refund request.';
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-sm text-slate-500">Loading order...</div>;
  if (!order) return <div className="p-8 text-center text-sm text-red-600">Order not found.</div>;

  const canRequestRefund = ['CONFIRMED', 'PROCESSING', 'COMPLETED', 'PARTIALLY_REFUNDED'].includes(
    order.status
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-brand text-2xl sm:text-3xl font-bold">
            Order {order.orderNumber}
          </h1>
          <p className="text-sm text-slate-600">
            Placed on {new Date(order.createdAt).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={order.status} />
          {order.invoice && (
            <Link
              to={`/client/invoices/${order.invoice.id}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#142B4A] text-white text-sm font-semibold"
            >
              <Receipt className="w-4 h-4" aria-hidden="true" />
              View GST Invoice
            </Link>
          )}
        </div>
      </div>

      {/* Items */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 font-bold">Ordered Legal Services</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
              <tr>
                <th className="px-6 py-3">Service</th>
                <th className="px-6 py-3">Qty</th>
                <th className="px-6 py-3">Taxable</th>
                <th className="px-6 py-3">GST</th>
                <th className="px-6 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-6 py-3 font-medium">{item.serviceName}</td>
                  <td className="px-6 py-3">{item.quantity}</td>
                  <td className="px-6 py-3">INR {Number(item.taxableAmt).toLocaleString('en-IN')}</td>
                  <td className="px-6 py-3">{Number(item.gstRate)}%</td>
                  <td className="px-6 py-3 text-right font-semibold">
                    INR {Number(item.totalAmt).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Status Timeline & Refund */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="font-bold text-lg mb-4">Order Status Timeline</h2>
          <ol className="space-y-3 border-l-2 border-[#C6A15B] pl-4">
            {order.statusHistory?.map((h) => (
              <li key={h.id} className="text-sm">
                <p className="font-semibold">{h.toStatus}</p>
                {h.note && <p className="text-xs text-slate-600">{h.note}</p>}
                <p className="text-[11px] text-slate-600">
                  {new Date(h.createdAt).toLocaleString('en-IN')}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">Refunds</h2>
            {canRequestRefund && !showRefundForm && (
              <button
                type="button"
                onClick={() => setShowRefundForm(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 text-xs font-semibold hover:bg-amber-200"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Request Refund
              </button>
            )}
          </div>

          {showRefundForm && (
            <form onSubmit={handleRefundSubmit} className="space-y-3 p-4 bg-slate-50 rounded-lg">
              <div>
                <label htmlFor="refundAmt" className="block text-xs font-semibold mb-1">
                  Refund Amount (INR)
                </label>
                <input
                  id="refundAmt"
                  type="number"
                  step="0.01"
                  required
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  className="w-full px-3 py-1.5 rounded border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label htmlFor="refundReason" className="block text-xs font-semibold mb-1">
                  Reason for Refund *
                </label>
                <textarea
                  id="refundReason"
                  required
                  minLength={10}
                  rows={3}
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  className="w-full px-3 py-1.5 rounded border border-slate-300 text-sm"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-[#142B4A] text-white text-xs font-semibold"
                >
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowRefundForm(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {order.refunds && order.refunds.length > 0 ? (
            <div className="space-y-2">
              {order.refunds.map((r) => (
                <div key={r.id} className="p-3 rounded-lg border border-slate-200 text-sm">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-semibold">
                      INR {Number(r.requestedAmount).toLocaleString('en-IN')}
                    </span>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="text-xs text-slate-600">{r.reason}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No refund requests for this order.</p>
          )}
        </div>
      </div>
    </div>
  );
}
