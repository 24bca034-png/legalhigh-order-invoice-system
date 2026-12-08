import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Scale,
  LayoutDashboard,
  Briefcase,
  ShoppingCart,
  FileText,
  Receipt,
  RotateCcw,
  Users,
  BarChart3,
  UserCircle,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user?.role === 'ADMIN';

  const navItems = isAdmin
    ? [
        { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/admin/services', label: 'Manage Services', icon: Briefcase },
        { to: '/admin/orders', label: 'Manage Orders', icon: FileText },
        { to: '/admin/invoices', label: 'Manage Invoices', icon: Receipt },
        { to: '/admin/refunds', label: 'Refunds', icon: RotateCcw },
        { to: '/admin/clients', label: 'Clients', icon: Users },
        { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
        { to: '/admin/profile', label: 'Profile', icon: UserCircle },
      ]
    : [
        { to: '/client/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/client/services', label: 'Legal Services', icon: Briefcase },
        { to: '/client/cart', label: 'Shopping Cart', icon: ShoppingCart },
        { to: '/client/orders', label: 'My Orders', icon: FileText },
        { to: '/client/profile', label: 'My Profile', icon: UserCircle },
      ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F5F7FA]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:top-2 focus:left-2 focus:px-4 focus:py-2 focus:bg-[#C6A15B] focus:text-[#142B4A] focus:font-bold focus:rounded"
      >
        Skip to main content
      </a>

      {/* Mobile Header */}
      <header className="md:hidden bg-[#142B4A] text-white px-4 py-3 flex items-center justify-between shadow">
        <Link to={isAdmin ? '/admin/dashboard' : '/client/dashboard'} className="flex items-center gap-2">
          <Scale className="w-6 h-6 text-[#C6A15B]" aria-hidden="true" />
          <span className="font-serif-brand text-lg font-bold tracking-wide">LEGALHIGH</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="p-2 rounded hover:bg-[#243F63]"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        aria-label="Primary Sidebar Navigation"
        className={`${
          mobileOpen ? 'block' : 'hidden'
        } md:flex md:flex-col md:w-64 bg-[#142B4A] text-white shrink-0`}
      >
        <div className="hidden md:flex items-center gap-3 px-6 py-5 border-b border-[#243F63]">
          <Scale className="w-7 h-7 text-[#C6A15B]" aria-hidden="true" />
          <div>
            <div className="font-serif-brand text-lg font-bold tracking-wider">LEGALHIGH</div>
            <div className="text-[11px] uppercase tracking-widest text-[#C6A15B]">
              {isAdmin ? 'Admin Portal' : 'Client Portal'}
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to || location.pathname.startsWith(item.to + '/');
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#C6A15B] text-[#142B4A] font-semibold'
                    : 'text-slate-200 hover:bg-[#243F63] hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#243F63]">
          <div className="mb-3 px-2">
            <p className="text-sm font-semibold text-white truncate">{user?.fullName}</p>
            <p className="text-xs text-slate-300 truncate">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#243F63] hover:bg-[#DC3545] text-white text-sm font-medium transition-colors"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
