import { useEffect, useState } from 'react';
import { Search, ShoppingCart } from 'lucide-react';
import { api } from '../../api/client';
import { Service } from '../../types';
import { useToast } from '../../context/ToastContext';

export function ServicesPage() {
  const { showToast } = useToast();
  const [services, setServices] = useState<Service[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    api
      .get('/services', { params: { search: search || undefined, category } })
      .then((res) => setServices(res.data.data || []))
      .finally(() => setLoading(false));
  }, [search, category]);

  const categories = ['ALL', ...Array.from(new Set(services.map((s) => s.category)))];

  const handleAddToCart = async (serviceId: number) => {
    setAddingId(serviceId);
    try {
      await api.post('/cart/items', { serviceId, quantity: 1 });
      showToast('Service added to your cart.');
    } catch {
      showToast('Could not add service to cart.', 'error');
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-brand text-2xl sm:text-3xl font-bold">Legal Services Catalog</h1>
        <p className="text-sm text-slate-600">Select corporate legal services to add to your order</p>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" aria-hidden="true" />
          <label htmlFor="service-search" className="sr-only">Search legal services</label>
          <input
            id="service-search"
            type="text"
            placeholder="Search legal services..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label htmlFor="service-category" className="sr-only">Filter by category</label>
          <select
            id="service-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full sm:w-56 px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'ALL' ? 'All Categories' : c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="p-12 text-center text-sm text-slate-500">Loading legal services...</div>
      ) : services.length === 0 ? (
        <div className="p-12 text-center text-sm text-slate-500 bg-white rounded-xl border border-slate-200">
          No matching legal services found.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((svc) => (
            <article
              key={svc.id}
              className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between"
            >
              <div>
                <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#C6A15B] mb-1">
                  {svc.category}
                </span>
                <h2 className="text-lg font-bold text-[#142B4A] mb-2">{svc.name}</h2>
                <p className="text-sm text-slate-600 mb-4 leading-relaxed">{svc.description}</p>
              </div>
              <div className="pt-4 border-t border-slate-100">
                <div className="flex items-baseline justify-between mb-3">
                  <span className="text-xl font-bold text-[#142B4A]">
                    INR {Number(svc.price).toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    GST: {Number(svc.gstRate)}% (SAC {svc.sacCode})
                  </span>
                </div>
                <button
                  type="button"
                  disabled={addingId === svc.id}
                  onClick={() => handleAddToCart(svc.id)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#142B4A] hover:bg-[#243F63] text-white text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                  <span>{addingId === svc.id ? 'Adding...' : 'Add to Cart'}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
