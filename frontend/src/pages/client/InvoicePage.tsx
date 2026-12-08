import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Download } from 'lucide-react';
import { api } from '../../api/client';
import { Invoice } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';

export function InvoicePage() {
  const { id } = useParams();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/invoices/${id}`)
      .then((res) => setInvoice(res.data.data))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDownloadPdf = () => {
    if (!invoice) return;
    const token = localStorage.getItem('legalhigh_token');
    window.open(`/api/invoices/${invoice.id}/pdf?token=${token}`, '_blank');
  };

  if (loading) return <div className="p-8 text-center text-sm text-slate-500">Loading invoice...</div>;
  if (!invoice) return <div className="p-8 text-center text-sm text-red-600">Invoice not found.</div>;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif-brand text-2xl sm:text-3xl font-bold">
          GST Tax Invoice
        </h1>
        <button
          type="button"
          onClick={handleDownloadPdf}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#142B4A] hover:bg-[#243F63] text-white text-sm font-semibold"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Download PDF Invoice
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h2 className="font-serif-brand text-xl font-bold text-[#142B4A]">
              {invoice.companyName}
            </h2>
            <p className="text-xs text-slate-600 mt-1">GSTIN: {invoice.companyGstin}</p>
            <p className="text-xs text-slate-600">State Code: {invoice.companyStateCode}</p>
            <p className="text-xs text-slate-600 max-w-sm mt-1">{invoice.companyAddress}</p>
          </div>
          <div className="text-right space-y-1">
            <p className="text-sm font-bold text-[#142B4A]">Invoice #{invoice.invoiceNumber}</p>
            <p className="text-xs text-slate-600">
              Date: {new Date(invoice.invoiceDate).toLocaleDateString('en-IN')}
            </p>
            <div className="pt-1">
              <StatusBadge status={invoice.paymentStatus} />
            </div>
          </div>
        </div>

        {/* Bill To */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
            Bill To
          </h3>
          <p className="font-semibold text-sm">{invoice.customerName}</p>
          {invoice.customerCompany && <p className="text-sm text-slate-700">{invoice.customerCompany}</p>}
          <p className="text-xs text-slate-600">{invoice.customerAddress}</p>
          <p className="text-xs text-slate-600">
            {invoice.customerState} (Code: {invoice.customerStateCode}) - {invoice.customerPinCode}
          </p>
          {invoice.customerGstin && (
            <p className="text-xs text-slate-600 mt-1">Customer GSTIN: {invoice.customerGstin}</p>
          )}
        </div>

        {/* Items */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
              <tr>
                <th className="px-4 py-2.5">Service</th>
                <th className="px-4 py-2.5">SAC</th>
                <th className="px-4 py-2.5 text-right">Qty</th>
                <th className="px-4 py-2.5 text-right">Rate</th>
                <th className="px-4 py-2.5 text-right">Taxable</th>
                <th className="px-4 py-2.5 text-right">GST %</th>
                <th className="px-4 py-2.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {invoice.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-medium">{item.serviceName}</td>
                  <td className="px-4 py-3 text-slate-600">{item.sacCode}</td>
                  <td className="px-4 py-3 text-right">{item.quantity}</td>
                  <td className="px-4 py-3 text-right">
                    {Number(item.unitPrice).toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {Number(item.taxableAmt).toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-right">{Number(item.gstRate)}%</td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {Number(item.totalAmt).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-full max-w-xs space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Taxable Amount</span>
              <span>INR {Number(invoice.taxableTotal).toLocaleString('en-IN')}</span>
            </div>
            {invoice.isInterState ? (
              <div className="flex justify-between">
                <span className="text-slate-600">IGST</span>
                <span>INR {Number(invoice.igstTotal).toLocaleString('en-IN')}</span>
              </div>
            ) : (
              <>
                <div className="flex justify-between">
                  <span className="text-slate-600">CGST</span>
                  <span>INR {Number(invoice.cgstTotal).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">SGST</span>
                  <span>INR {Number(invoice.sgstTotal).toLocaleString('en-IN')}</span>
                </div>
              </>
            )}
            <div className="flex justify-between font-bold text-base pt-2 border-t border-slate-300">
              <span>Grand Total</span>
              <span>INR {Number(invoice.grandTotal).toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
