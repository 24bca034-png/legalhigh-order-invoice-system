import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Eye } from 'lucide-react';
import { api } from '../../api/client';
import { Invoice } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';

export function ManageInvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api
      .get('/invoices', { params: { search: search || undefined } })
      .then((res) => setInvoices(res.data.data || []));
  }, [search]);

  const downloadPdf = (id: number) => {
    const token = localStorage.getItem('legalhigh_token');
    window.open(`/api/invoices/${id}/pdf?token=${token}`, '_blank');
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif-brand text-2xl sm:text-3xl font-bold">Manage Invoices</h1>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <input
          type="text"
          placeholder="Search invoice number or customer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-80 px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-6 py-3">Invoice #</th>
              <th className="px-6 py-3">Customer</th>
              <th className="px-6 py-3">Date</th>
              <th className="px-6 py-3">Grand Total</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {invoices.map((inv) => (
              <tr key={inv.id}>
                <td className="px-6 py-3 font-semibold">{inv.invoiceNumber}</td>
                <td className="px-6 py-3">{inv.customerName}</td>
                <td className="px-6 py-3 text-slate-600">
                  {new Date(inv.invoiceDate).toLocaleDateString('en-IN')}
                </td>
                <td className="px-6 py-3 font-medium">
                  INR {Number(inv.grandTotal).toLocaleString('en-IN')}
                </td>
                <td className="px-6 py-3">
                  <StatusBadge status={inv.paymentStatus} />
                </td>
                <td className="px-6 py-3 text-right space-x-3">
                  <Link
                    to={`/admin/invoices/${inv.id}`}
                    className="inline-flex items-center gap-1 text-[#243F63] font-semibold"
                  >
                    <Eye className="w-4 h-4" /> View
                  </Link>
                  <button
                    type="button"
                    onClick={() => downloadPdf(inv.id)}
                    className="inline-flex items-center gap-1 text-[#142B4A] font-semibold"
                  >
                    <Download className="w-4 h-4" /> PDF
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
