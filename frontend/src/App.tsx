import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

import { ClientDashboard } from './pages/client/ClientDashboard';
import { ServicesPage } from './pages/client/ServicesPage';
import { CartPage } from './pages/client/CartPage';
import { CheckoutPage } from './pages/client/CheckoutPage';
import { MyOrdersPage } from './pages/client/MyOrdersPage';
import { OrderDetailsPage } from './pages/client/OrderDetailsPage';
import { InvoicePage } from './pages/client/InvoicePage';
import { ProfilePage } from './pages/client/ProfilePage';

import { AdminDashboard } from './pages/admin/AdminDashboard';
import { ManageServicesPage } from './pages/admin/ManageServicesPage';
import { ManageOrdersPage } from './pages/admin/ManageOrdersPage';
import { ManageInvoicesPage } from './pages/admin/ManageInvoicesPage';
import { ManageRefundsPage } from './pages/admin/ManageRefundsPage';
import { ManageClientsPage } from './pages/admin/ManageClientsPage';
import { ReportsPage } from './pages/admin/ReportsPage';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Client Routes */}
            <Route
              path="/client/*"
              element={
                <ProtectedRoute allowedRoles={['CLIENT']}>
                  <Layout>
                    <Routes>
                      <Route path="dashboard" element={<ClientDashboard />} />
                      <Route path="services" element={<ServicesPage />} />
                      <Route path="cart" element={<CartPage />} />
                      <Route path="checkout" element={<CheckoutPage />} />
                      <Route path="orders" element={<MyOrdersPage />} />
                      <Route path="orders/:id" element={<OrderDetailsPage />} />
                      <Route path="invoices/:id" element={<InvoicePage />} />
                      <Route path="profile" element={<ProfilePage />} />
                      <Route path="*" element={<Navigate to="/client/dashboard" replace />} />
                    </Routes>
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin/*"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <Layout>
                    <Routes>
                      <Route path="dashboard" element={<AdminDashboard />} />
                      <Route path="services" element={<ManageServicesPage />} />
                      <Route path="orders" element={<ManageOrdersPage />} />
                      <Route path="invoices" element={<ManageInvoicesPage />} />
                      <Route path="invoices/:id" element={<InvoicePage />} />
                      <Route path="refunds" element={<ManageRefundsPage />} />
                      <Route path="clients" element={<ManageClientsPage />} />
                      <Route path="reports" element={<ReportsPage />} />
                      <Route path="profile" element={<ProfilePage />} />
                      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                    </Routes>
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
