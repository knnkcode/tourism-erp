import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types';

interface RoleGuardProps {
  children: React.ReactNode;
  roles: UserRole[];
  fallbackPath?: string;
}

const RoleGuard: React.FC<RoleGuardProps> = ({ children, roles, fallbackPath }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!roles.includes(user.role)) {
    if (fallbackPath) {
      return <Navigate to={fallbackPath} replace />;
    }
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        height: '60vh', gap: '16px',
      }}>
        <span style={{ fontSize: '48px' }}>🔒</span>
        <h2 style={{ color: '#1e293b', margin: 0 }}>Yetkiniz Yok</h2>
        <p style={{ color: '#64748b', margin: 0 }}>Bu sayfaya erişim yetkiniz bulunmamaktadır.</p>
      </div>
    );
  }

  return <>{children}</>;
};

export default RoleGuard;
