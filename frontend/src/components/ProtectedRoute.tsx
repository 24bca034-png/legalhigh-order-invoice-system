import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Role } from '../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA]" role="status">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#142B4A] border-t-[#C6A15B] rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-medium text-[#243F63]">Loading Legalhigh Portal...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={user.role === 'ADMIN' ? '/admin/dashboard' : '/client/dashboard'}
        replace
      />
    );
  }

  return <>{children}</>;
}
