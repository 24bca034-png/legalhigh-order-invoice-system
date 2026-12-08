import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';

interface ClientRow {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  companyName?: string | null;
  isActive: boolean;
  _count: { orders: number };
}

export function ManageClientsPage() {
  const { showToast } = useToast();
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [search, setSearch] = useState('');

  const load = () => {
    api
      .get('/admin/users', { params: { search: search || undefined } })
      .then((res) => setClients(res.data.data || []));
  };

  useEffect(() => {
    load();
  }, [search]);

  const toggleStatus = async (id: number) => {
    try {
      const res = await api.patch(`/admin/users/${id}/toggle-status`);
      showToast(res.data.message);
      load();
    } catch {
      showToast('Failed to update client status.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif-brand text-2xl sm:text-3xl font-bold">Manage Clients</h1>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <input
          type="text"
          placeholder="Search clients by name, email, or company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-96 px-3 py-2 rounded-lg border border-slate-300 text-sm"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-6 py-3">Name</th>
              <th className="px-6 py-3">Email</th>
              <th className="px-6 py-3">Company</th>
              <th className="px-6 py-3">Orders</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {clients.map((c) => (
              <tr key={c.id}>
                <td className="px-6 py-3 font-semibold">{c.fullName}</td>
                <td className="px-6 py-3">{c.email}</td>
                <td className="px-6 py-3 text-slate-600">{c.companyName || '-'}</td>
                <td className="px-6 py-3">{c._count.orders}</td>
                <td className="px-6 py-3">{c.isActive ? 'Active' : 'Inactive'}</td>
                <td className="px-6 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleStatus(c.id)}
                    className={`px-3 py-1 rounded text-xs font-semibold text-white ${
                      c.isActive ? 'bg-[#DC3545]' : 'bg-[#198754]'
                    }`}
                  >
                    {c.isActive ? 'Deactivate' : 'Activate'}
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
