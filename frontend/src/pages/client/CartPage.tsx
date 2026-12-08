import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { api } from '../../api/client';
import { Cart } from '../../types';
import { useToast } from '../../context/ToastContext';

export function CartPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);

  const loadCart = () => {
    api
      .get('/cart')
      .then((res) => setCart(res.data.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCart();
  }, []);

  const updateQty = async (itemId: number, quantity: number) => {
    if (quantity < 1) return;
    try {
      const res = await api.put(`/cart/items/${itemId}`, { quantity });
      setCart(res.data.data);
    } catch {
      showToast('Failed to update quantity.', 'error');
    }
  };

  const removeItem = async (itemId: number) => {
    try {
      const res = await api.delete(`/cart/items/${itemId}`);
      setCart(res.data.data);
      showToast('Item removed from cart.');
    } catch {
      showToast('Failed to remove item.', 'error');
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-sm text-slate-500">Loading cart...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="font-serif-brand text-2xl sm:text-3xl font-bold">Shopping Cart</h1>

      {!cart || cart.items.length === 0 ? (
        <div className="bg-white p-10 rounded-xl shadow-sm border border-slate-200 text-center">
          <p className="text-slate-600 mb-4">Your shopping cart is currently empty.</p>
          <Link
            to="/client/services"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#142B4A] text-white text-sm font-semibold"
          >
            Browse Legal Services
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item) => (
              <div
                key={item.id}
                className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <h2 className="font-bold text-base">{item.service.name}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Unit Price: INR {Number(item.service.price).toLocaleString('en-IN')} | GST:{' '}
                    {Number(item.service.gstRate)}%
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-slate-300 rounded-lg">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.service.name}`}
                      onClick={() => updateQty(item.id, item.quantity - 1)}
                      className="p-2 hover:bg-slate-100"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="px-3 text-sm font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.service.name}`}
                      onClick={() => updateQty(item.id, item.quantity + 1)}
                      className="p-2 hover:bg-slate-100"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="text-right min-w-[100px]">
                    <p className="font-bold text-sm">
                      INR {Number(item.lineTotal).toLocaleString('en-IN')}
                    </p>
                    <p className="text-[11px] text-slate-500">incl. GST</p>
                  </div>

                  <button
                    type="button"
                    aria-label={`Remove ${item.service.name}`}
                    onClick={() => removeItem(item.id)}
                    className="p-2 text-[#DC3545] hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit space-y-4">
            <h2 className="text-lg font-bold border-b border-slate-200 pb-3">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Subtotal (Taxable)</span>
                <span className="font-medium">INR {Number(cart.subtotal).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Estimated GST</span>
                <span className="font-medium">INR {Number(cart.gstTotal).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-base font-bold pt-3 border-t border-slate-200">
                <span>Grand Total</span>
                <span>INR {Number(cart.grandTotal).toLocaleString('en-IN')}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/client/checkout')}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#C6A15B] hover:bg-[#b5904c] text-[#142B4A] font-semibold text-sm"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
