import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { Cart } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const INDIAN_STATES = [
  { name: 'Maharashtra', code: '27' },
  { name: 'Delhi', code: '07' },
  { name: 'Karnataka', code: '29' },
  { name: 'Tamil Nadu', code: '33' },
  { name: 'Gujarat', code: '24' },
  { name: 'Telangana', code: '36' },
  { name: 'West Bengal', code: '19' },
  { name: 'Uttar Pradesh', code: '09' },
];

export function CheckoutPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [cart, setCart] = useState<Cart | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    billingName: user?.fullName || '',
    billingCompany: user?.companyName || '',
    billingEmail: user?.email || '',
    billingPhone: user?.phone || '',
    billingAddress: '',
    billingCity: '',
    billingState: 'Maharashtra',
    billingStateCode: '27',
    billingPinCode: '',
    billingGstin: user?.gstin || '',
    notes: '',
  });

  useEffect(() => {
    api.get('/cart').then((res) => setCart(res.data.data));
  }, []);

  const isInterState = form.billingStateCode !== '27';

  const handleStateChange = (stateName: string) => {
    const found = INDIAN_STATES.find((s) => s.name === stateName);
    setForm({
      ...form,
      billingState: stateName,
      billingStateCode: found ? found.code : '27',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/orders', form);
      showToast('Order placed and GST invoice generated!');
      navigate(`/client/orders/${res.data.data.order.id}`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to place order.';
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-brand text-2xl sm:text-3xl font-bold">Checkout &amp; Billing</h1>
        <p className="text-sm text-slate-600">
          Simulated payment workflow — GST invoice is generated automatically upon order placement
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
          <h2 className="text-lg font-bold border-b border-slate-200 pb-2">Billing Information</h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="billingName" className="block text-sm font-medium mb-1">
                Full Name *
              </label>
              <input
                id="billingName"
                required
                value={form.billingName}
                onChange={(e) => setForm({ ...form, billingName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label htmlFor="billingCompany" className="block text-sm font-medium mb-1">
                Company Name
              </label>
              <input
                id="billingCompany"
                value={form.billingCompany}
                onChange={(e) => setForm({ ...form, billingCompany: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label htmlFor="billingEmail" className="block text-sm font-medium mb-1">
                Billing Email *
              </label>
              <input
                id="billingEmail"
                type="email"
                required
                value={form.billingEmail}
                onChange={(e) => setForm({ ...form, billingEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label htmlFor="billingPhone" className="block text-sm font-medium mb-1">
                Phone *
              </label>
              <input
                id="billingPhone"
                required
                value={form.billingPhone}
                onChange={(e) => setForm({ ...form, billingPhone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="billingAddress" className="block text-sm font-medium mb-1">
              Street Address *
            </label>
            <input
              id="billingAddress"
              required
              value={form.billingAddress}
              onChange={(e) => setForm({ ...form, billingAddress: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="billingCity" className="block text-sm font-medium mb-1">
                City *
              </label>
              <input
                id="billingCity"
                required
                value={form.billingCity}
                onChange={(e) => setForm({ ...form, billingCity: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label htmlFor="billingState" className="block text-sm font-medium mb-1">
                State *
              </label>
              <select
                id="billingState"
                value={form.billingState}
                onChange={(e) => handleStateChange(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s.code} value={s.name}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="billingPinCode" className="block text-sm font-medium mb-1">
                PIN Code *
              </label>
              <input
                id="billingPinCode"
                required
                value={form.billingPinCode}
                onChange={(e) => setForm({ ...form, billingPinCode: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="billingGstin" className="block text-sm font-medium mb-1">
              GSTIN (Optional)
            </label>
            <input
              id="billingGstin"
              placeholder="e.g. 27AABCA1234D1Z2"
              value={form.billingGstin}
              onChange={(e) => setForm({ ...form, billingGstin: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>

        {/* Summary */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit space-y-4">
          <h2 className="text-lg font-bold border-b border-slate-200 pb-2">Tax &amp; Order Summary</h2>
          {cart ? (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Items ({cart.items.length})</span>
                <span>INR {Number(cart.subtotal).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>Tax Type</span>
                <span>{isInterState ? 'IGST (Inter-State)' : 'CGST + SGST (Intra-State)'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Total GST</span>
                <span>INR {Number(cart.gstTotal).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-base font-bold pt-3 border-t border-slate-200">
                <span>Payable Total</span>
                <span>INR {Number(cart.grandTotal).toLocaleString('en-IN')}</span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Loading summary...</p>
          )}

          <button
            type="submit"
            disabled={submitting || !cart || cart.items.length === 0}
            className="w-full py-2.5 rounded-lg bg-[#142B4A] hover:bg-[#243F63] text-white font-semibold text-sm disabled:opacity-60"
          >
            {submitting ? 'Processing Order...' : 'Place Order (Simulated Payment)'}
          </button>
        </div>
      </form>
    </div>
  );
}
