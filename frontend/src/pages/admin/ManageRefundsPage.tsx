import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { Refund } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';

export function ManageRefundsPage() {
  const { showToast } = useToast();
  const [refunds, setRefunds] = useState<Refund[]>([]);

  const load = () => {
    api.get('/refunds').then((res) => setRefunds(res.data.data || []));
  };

  useEffect(() => {
    load();
  }, []);

  const handleAction = async (refund: Refund, action: 'APPROVE' | 'REJECT') => {
    const adminNote = window.prompt(
      action === 'APPROVE' ? 'Optional approval note:' : 'Reason for rejection:'
    );
    if (action === 'REJECT' && !adminNote) return;

    try {
      await api.patch(`/refunds/${refund.id}`, {
        action,
        approvedAmount: action === 'APPROVE' ? Number(refund.requestedAmount) : undefined,
        adminNote: adminNote || undefined,
      });
      showToast(`Refund ${action === 'APPROVE' ? 'approved & processed' : 'rejected'}.`);
      load();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to process refund.';
      showToast(msg, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif-brand text-2xl sm:text-3xl font-bold">Refund Management</h1>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-6 py-3">Order #</th>
              <th className="px-6 py-3">Client</th>
              <th className="px-6 py-3">Requested</th>
              <th className="px-6 py-3">Reason</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {refunds.map((r) => (
              <tr key={r.id}>
                <td className="px-6 py-3 font-semibold">{r.order?.orderNumber}</td>
                <td className="px-6 py-3">{r.user?.fullName}</td>
                <td className="px-6 py-3">
                  INR {Number(r.requestedAmount).toLocaleString('en-IN')}
                </td>
                <td className="px-6 py-3 max-w-xs truncate">{r.reason}</td>
                <td className="px-6 py-3">
                  <StatusBadge status={r.status} />
                </td>
                <td className="px-6 py-3 text-right space-x-2">
                  {r.status === 'REQUESTED' && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleAction(r, 'APPROVE')}
                        className="px-3 py-1 rounded bg-[#198754] text-white text-xs font-semibold"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAction(r, 'REJECT')}
                        className="px-3 py-1 rounded bg-[#DC3545] text-white text-xs font-semibold"
                      >
                        Reject
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
