import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { api } from '../../api/client';
import { Service } from '../../types';
import { useToast } from '../../context/ToastContext';

export function ManageServicesPage() {
  const { showToast } = useToast();
  const [services, setServices] = useState<Service[]>([]);
  const [editing, setEditing] = useState<Service | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: '',
    category: '',
    description: '',
    price: '',
    gstRate: '18',
    sacCode: '998211',
    isActive: true,
  });

  const load = () => {
    api.get('/services', { params: { includeInactive: 'true' } }).then((res) => {
      setServices(res.data.data || []);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setEditing(null);
    setForm({
      name: '',
      category: '',
      description: '',
      price: '',
      gstRate: '18',
      sacCode: '998211',
      isActive: true,
    });
    setShowForm(true);
  };

  const openEdit = (s: Service) => {
    setEditing(s);
    setForm({
      name: s.name,
      category: s.category,
      description: s.description,
      price: s.price,
      gstRate: s.gstRate,
      sacCode: s.sacCode,
      isActive: s.isActive,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/services/${editing.id}`, form);
        showToast('Service updated.');
      } else {
        await api.post('/services', form);
        showToast('Service created.');
      }
      setShowForm(false);
      load();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to save service.';
      showToast(msg, 'error');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this legal service?')) return;
    try {
      await api.delete(`/services/${id}`);
      showToast('Service deleted.');
      load();
    } catch {
      showToast('Could not delete service.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif-brand text-2xl sm:text-3xl font-bold">Manage Legal Services</h1>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#142B4A] text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Add Service
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4"
        >
          <h2 className="font-bold text-lg">{editing ? 'Edit Service' : 'New Legal Service'}</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Service Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <input
              required
              placeholder="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <input
              required
              type="number"
              step="0.01"
              placeholder="Price (INR)"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <input
              required
              type="number"
              step="0.01"
              placeholder="GST Rate (%)"
              value={form.gstRate}
              onChange={(e) => setForm({ ...form, gstRate: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <textarea
            required
            rows={3}
            placeholder="Service description..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Active (visible to clients)
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#142B4A] text-white text-sm font-semibold"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-6 py-3">Name</th>
              <th className="px-6 py-3">Category</th>
              <th className="px-6 py-3">Price</th>
              <th className="px-6 py-3">GST %</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {services.map((s) => (
              <tr key={s.id}>
                <td className="px-6 py-3 font-semibold">{s.name}</td>
                <td className="px-6 py-3 text-slate-600">{s.category}</td>
                <td className="px-6 py-3">INR {Number(s.price).toLocaleString('en-IN')}</td>
                <td className="px-6 py-3">{Number(s.gstRate)}%</td>
                <td className="px-6 py-3">{s.isActive ? 'Active' : 'Inactive'}</td>
                <td className="px-6 py-3 text-right space-x-2">
                  <button
                    type="button"
                    aria-label={`Edit ${s.name}`}
                    onClick={() => openEdit(s)}
                    className="p-1.5 text-[#243F63] hover:bg-slate-100 rounded"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${s.name}`}
                    onClick={() => handleDelete(s.id)}
                    className="p-1.5 text-[#DC3545] hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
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
