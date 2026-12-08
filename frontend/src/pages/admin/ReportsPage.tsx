import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { api } from '../../api/client';
import { Order, Refund } from '../../types';

export function ReportsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [refunds, setRefunds] = useState<Refund[]>([]);

  useEffect(() => {
    api.get('/admin/reports').then((res) => {
      setOrders(res.data.data.orders || []);
      setRefunds(res.data.data.refunds || []);
    });
  }, []);

  const exportCsv = () => {
    const headers = ['Order Number', 'Client', 'Date', 'Subtotal', 'GST', 'Grand Total', 'Status'];
    const rows = orders.map((o) => [
      o.orderNumber,
      `"${o.billingName}"`,
      new Date(o.createdAt).toISOString().split('T')[0],
      o.subtotal,
      o.gstTotal,
      o.grandTotal,
      o.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `legalhigh-orders-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif-brand text-2xl sm:text-3xl font-bold">Business Reports</h1>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#142B4A] text-white text-sm font-semibold"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Export Orders CSV
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="font-bold text-lg mb-1">Order Summary</h2>
          <p className="text-3xl font-bold text-[#142B4A]">{orders.length}</p>
          <p className="text-xs text-slate-500 mt-1">Total orders recorded</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="font-bold text-lg mb-1">Refund Requests</h2>
          <p className="text-3xl font-bold text-[#243F63]">{refunds.length}</p>
          <p className="text-xs text-slate-500 mt-1">Total refund requests</p>
        </div>
      </div>
    </div>
  );
}
