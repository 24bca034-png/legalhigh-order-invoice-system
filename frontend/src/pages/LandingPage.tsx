import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Scale, ShieldCheck, FileCheck2, Clock, Phone, Mail, MapPin, ArrowRight } from 'lucide-react';
import { api } from '../api/client';
import { Service } from '../types';

export function LandingPage() {
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    api
      .get('/services')
      .then((res) => setServices((res.data.data || []).slice(0, 6)))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-[#142B4A]">
      {/* Header */}
      <header className="bg-[#142B4A] text-white sticky top-0 z-30 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <Scale className="w-7 h-7 text-[#C6A15B]" aria-hidden="true" />
            <span className="font-serif-brand text-xl font-bold tracking-wider">LEGALHIGH</span>
          </Link>
          <nav aria-label="Public Navigation" className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-medium text-white hover:text-[#C6A15B] transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#C6A15B] text-[#142B4A] hover:bg-[#b5904c] transition-colors"
            >
              Client Register
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-to-br from-[#142B4A] to-[#243F63] text-white py-20 px-4">
          <div className="max-w-5xl mx-auto text-center">
            <p className="text-xs uppercase tracking-[0.25em] text-[#C6A15B] font-semibold mb-3">
              Corporate Law &amp; Advisory Practice
            </p>
            <h1 className="font-serif-brand text-4xl sm:text-5xl font-bold leading-tight mb-6">
              Precision Corporate Legal Services, Transparent GST Billing
            </h1>
            <p className="text-slate-200 text-lg max-w-2xl mx-auto mb-8">
              Legalhigh empowers growing enterprises with structured corporate legal advisory,
              instant order tracking, and automated GST-compliant invoicing.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#C6A15B] text-[#142B4A] font-semibold hover:bg-[#b5904c] transition-colors"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-white/30 text-white font-semibold hover:bg-white/10 transition-colors"
              >
                Client / Admin Login
              </Link>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-16 px-4 max-w-7xl mx-auto" aria-labelledby="features-heading">
          <h2 id="features-heading" className="font-serif-brand text-3xl font-bold text-center mb-10">
            Why Enterprises Trust Legalhigh
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: ShieldCheck,
                title: 'Fixed-Fee Legal Clarity',
                desc: 'Transparent service pricing with configurable SAC codes and automated CGST/SGST/IGST calculation.',
              },
              {
                icon: FileCheck2,
                title: 'Instant GST Invoices',
                desc: 'Download sequentially numbered, audit-ready PDF tax invoices immediately upon order confirmation.',
              },
              {
                icon: Clock,
                title: 'Real-Time Matter Tracking',
                desc: 'Track every legal engagement from confirmation through completion with full status history.',
              },
            ].map((f) => (
              <div key={f.title} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <f.icon className="w-8 h-8 text-[#C6A15B] mb-4" aria-hidden="true" />
                <h3 className="text-lg font-bold mb-2">{f.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Services Preview */}
        {services.length > 0 && (
          <section className="py-14 px-4 bg-white border-y border-slate-200" aria-labelledby="services-heading">
            <div className="max-w-7xl mx-auto">
              <div className="flex items-center justify-between mb-8">
                <h2 id="services-heading" className="font-serif-brand text-3xl font-bold">
                  Featured Legal Services
                </h2>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-[#243F63] hover:text-[#C6A15B] inline-flex items-center gap-1"
                >
                  View all services <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                {services.map((s) => (
                  <article key={s.id} className="p-5 rounded-xl border border-slate-200 bg-[#F5F7FA]">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                      {s.category}
                    </span>
                    <h3 className="text-lg font-bold mt-1 mb-2">{s.name}</h3>
                    <p className="text-sm text-slate-600 line-clamp-2 mb-4">{s.description}</p>
                    <div className="flex items-center justify-between text-sm font-semibold">
                      <span>INR {Number(s.price).toLocaleString('en-IN')}</span>
                      <span className="text-xs text-slate-500">+ {Number(s.gstRate)}% GST</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Contact */}
        <section className="py-14 px-4 max-w-5xl mx-auto" aria-labelledby="contact-heading">
          <h2 id="contact-heading" className="font-serif-brand text-2xl font-bold text-center mb-8">
            Contact Legalhigh Corporate Law LLP
          </h2>
          <div className="grid sm:grid-cols-3 gap-6 text-center bg-white p-8 rounded-xl shadow-sm border border-slate-200">
            <div>
              <MapPin className="w-6 h-6 text-[#C6A15B] mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm font-semibold">Mumbai Headquarters</p>
              <p className="text-xs text-slate-600 mt-1">14th Floor, Nariman Bhavan, Nariman Point, Mumbai 400021</p>
            </div>
            <div>
              <Phone className="w-6 h-6 text-[#C6A15B] mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm font-semibold">Direct Desk</p>
              <p className="text-xs text-slate-600 mt-1">+91-22-6612-8900</p>
            </div>
            <div>
              <Mail className="w-6 h-6 text-[#C6A15B] mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm font-semibold">Client Billing</p>
              <p className="text-xs text-slate-600 mt-1">billing@legalhigh.com</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#142B4A] text-slate-300 text-xs py-6 text-center">
        &copy; {new Date().getFullYear()} Legalhigh Corporate Law LLP. All rights reserved.
      </footer>
    </div>
  );
}
