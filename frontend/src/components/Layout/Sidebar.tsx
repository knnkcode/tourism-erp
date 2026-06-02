import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { theme } from '../../theme';
import {
  LayoutDashboard, Truck, Bus, BookUser, UserCog, KeyRound,
  Building2, Globe, Users, Shield, History, BarChart3,
  ChevronDown, LogOut, X
} from 'lucide-react';

interface NavItem {
  path: string;
  label: string;
  icon: React.ReactNode;
  hasSubmenu?: boolean;
  roles?: string[];
}

interface SidebarProps {
  onClose?: () => void;
}

const navItems: NavItem[] = [
  { path: '/', label: 'Dashboard', icon: <LayoutDashboard size={18} />, roles: ['SUPER_ADMIN', 'OPERATOR'] },
  { path: '/vehicles', label: 'Araçlar', icon: <Truck size={18} />, roles: ['SUPER_ADMIN', 'OPERATOR'] },
  { path: '/tours', label: 'Vip Turlar', hasSubmenu: true, icon: <Bus size={18} />, roles: ['SUPER_ADMIN', 'OPERATOR'] },
  { path: '/guests', label: 'Müşteri Rehberi', icon: <BookUser size={18} />, roles: ['SUPER_ADMIN', 'OPERATOR'] },
  { path: '/drivers', label: 'Şoförler', icon: <UserCog size={18} />, roles: ['SUPER_ADMIN', 'OPERATOR'] },
  { path: '/rentals', label: 'Rent A Car', hasSubmenu: true, icon: <KeyRound size={18} />, roles: ['SUPER_ADMIN', 'OPERATOR'] },
  { path: '/hotel', label: 'Otel Rezervasyonu', icon: <Building2 size={18} />, roles: ['SUPER_ADMIN', 'OPERATOR'] },
  { path: '/tour', label: 'Yurtdışı Tur', icon: <Globe size={18} />, roles: ['SUPER_ADMIN', 'OPERATOR'] },
  { path: '/users', label: 'Kullanıcılar', icon: <Users size={18} />, roles: ['SUPER_ADMIN'] },
  { path: '/permissions', label: 'Yetki Matrisi', icon: <Shield size={18} />, roles: ['SUPER_ADMIN'] },
  { path: '/activity-logs', label: 'Aktivite Logları', icon: <History size={18} />, roles: ['SUPER_ADMIN'] },
  { path: '/reports', label: 'Raporlar', icon: <BarChart3 size={18} />, roles: ['SUPER_ADMIN'] },
];

const Sidebar: React.FC<SidebarProps> = ({ onClose }) => {
  const location = useLocation();
  const { user, logout, hasRole } = useAuth();
  const [vehiclesExpanded, setVehiclesExpanded] = useState(false);
  const [rentalsExpanded, setRentalsExpanded] = useState(false);

  const visibleItems = navItems.filter(item => !item.roles || hasRole(...item.roles as any));

  const vehicleSubItems = [
    { path: '/active-tours', label: 'Aktif Turlar' },
    { path: '/tour-programs', label: 'Tur Programları' },
  ];

  const rentalSubItems = [
    { path: '/rentals', label: 'Araç Listesi' },
    { path: '/rentals/active', label: 'Aktif Kiralamalar' },
  ];

  const isVehicleActive = location.pathname === '/active-tours' || location.pathname === '/tour-programs';
  const isRentalsActive = location.pathname === '/rentals' || location.pathname.startsWith('/rentals/active');

  const styles = {
    sidebar: {
      width: '260px',
      minWidth: '260px',
      background: '#0f172a',
      color: '#ffffff',
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      position: 'sticky',
      top: 0,
      overflowY: 'auto',
      borderRight: '1px solid rgba(255,255,255,0.06)',
    } as React.CSSProperties,
    logo: {
      padding: '20px 20px 16px',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
    } as React.CSSProperties,
    logoInner: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
    } as React.CSSProperties,
    logoIcon: {
      width: '38px',
      height: '38px',
      borderRadius: '10px',
      background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '16px',
      fontWeight: 700,
      color: '#ffffff',
      flexShrink: 0,
    } as React.CSSProperties,
    logoTitle: {
      margin: 0,
      fontSize: '15px',
      fontWeight: 700,
      color: '#ffffff',
      lineHeight: 1.2,
      letterSpacing: '-0.01em',
    } as React.CSSProperties,
    logoSubtitle: {
      margin: 0,
      fontSize: '11px',
      color: '#64748b',
      letterSpacing: '0.02em',
    } as React.CSSProperties,
    nav: {
      flex: 1,
      padding: '12px 8px',
      display: 'flex',
      flexDirection: 'column',
      gap: '2px',
    } as React.CSSProperties,
    sectionLabel: {
      padding: '12px 16px 4px',
      fontSize: '10px',
      fontWeight: 600,
      color: '#475569',
      textTransform: 'uppercase',
      letterSpacing: '0.08em',
    } as React.CSSProperties,
    itemButton: (isActive: boolean) => ({
      width: '100%',
      padding: '8px 12px',
      borderRadius: '8px',
      border: 'none',
      background: isActive ? 'rgba(59,130,246,0.12)' : 'transparent',
      color: isActive ? '#ffffff' : '#94a3b8',
      fontSize: '14px',
      fontWeight: isActive ? 500 : 400,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '10px',
      transition: 'all 0.15s ease',
      fontFamily: "'Inter', sans-serif",
      position: 'relative' as const,
      boxShadow: isActive ? 'inset 3px 0 0 0 #3b82f6' : 'inset 0 0 0 0 transparent',
      textAlign: 'left' as const,
    }),
    itemLink: (isActive: boolean) => ({
      padding: '8px 12px',
      borderRadius: '8px',
      color: isActive ? '#ffffff' : '#94a3b8',
      fontSize: '14px',
      fontWeight: isActive ? 500 : 400,
      textDecoration: 'none',
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      transition: 'all 0.15s ease',
      position: 'relative' as const,
      boxShadow: isActive ? 'inset 3px 0 0 0 #3b82f6' : 'inset 0 0 0 0 transparent',
    } as React.CSSProperties),
    subLink: (isActive: boolean) => ({
      padding: '6px 12px 6px 16px',
      borderRadius: '6px',
      color: isActive ? '#ffffff' : '#94a3b8',
      fontSize: '13px',
      textDecoration: 'none',
      display: 'block',
      fontWeight: isActive ? 500 : 400,
      transition: 'all 0.15s ease',
      background: isActive ? 'rgba(59,130,246,0.1)' : 'transparent',
    } as React.CSSProperties),
    footer: {
      padding: '12px 16px',
      borderTop: '1px solid rgba(255,255,255,0.06)',
    } as React.CSSProperties,
    userCard: {
      padding: '12px',
      background: 'rgba(30,41,59,0.6)',
      borderRadius: '10px',
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
    } as React.CSSProperties,
    userInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
    } as React.CSSProperties,
    avatar: {
      width: '34px',
      height: '34px',
      borderRadius: '8px',
      background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '14px',
      fontWeight: 600,
      color: '#ffffff',
      flexShrink: 0,
    } as React.CSSProperties,
    userName: {
      margin: 0,
      fontSize: '13px',
      fontWeight: 600,
      color: '#f1f5f9',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    } as React.CSSProperties,
    userRole: {
      margin: 0,
      fontSize: '11px',
      color: '#64748b',
    } as React.CSSProperties,
    logoutBtn: {
      width: '100%',
      padding: '6px 12px',
      fontSize: '12px',
      color: '#94a3b8',
      background: 'rgba(239,68,68,0.1)',
      border: '1px solid rgba(239,68,68,0.15)',
      borderRadius: '6px',
      cursor: 'pointer',
      fontFamily: "'Inter', sans-serif",
      textAlign: 'center' as const,
      transition: 'all 0.15s ease',
    } as React.CSSProperties,
    closeBtn: {
      position: 'absolute' as const,
      top: '12px',
      right: '12px',
      background: 'none',
      border: 'none',
      color: '#64748b',
      cursor: 'pointer',
      padding: '4px',
    } as React.CSSProperties,
  };

  return (
    <div style={styles.sidebar}>
      {/* Logo */}
      <div style={styles.logo}>
        <div style={styles.logoInner}>
          <div style={styles.logoIcon}>TE</div>
          <div>
            <h1 style={styles.logoTitle}>Turizm ERP</h1>
            <p style={styles.logoSubtitle}>Yönetim Sistemi</p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} style={styles.closeBtn}><X size={16} /></button>
        )}
      </div>

      {/* Navigation */}
      <nav style={styles.nav}>
        {visibleItems.map((item) => {
          if (item.hasSubmenu) {
            const isExpanded = item.path === '/tours' ? vehiclesExpanded : rentalsExpanded;
            const toggleExpand = () => {
              if (item.path === '/tours') setVehiclesExpanded(!vehiclesExpanded);
              else if (item.path === '/rentals') setRentalsExpanded(!rentalsExpanded);
            };
            const isActive = item.path === '/tours' ? isVehicleActive : isRentalsActive;
            const subItems = item.path === '/tours' ? vehicleSubItems : rentalSubItems;

            return (
              <div key={item.path}>
                <button
                  onClick={toggleExpand}
                  style={styles.itemButton(isActive)}
                  onMouseEnter={(e) => {
                    if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                  <ChevronDown size={14} style={{
                    transition: 'transform 0.15s ease',
                    transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                    opacity: 0.5,
                  }} />
                </button>
                {isExpanded && (
                  <div style={{
                    marginLeft: '28px',
                    marginTop: '4px',
                    marginBottom: '4px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                  }}>
                    {subItems.map((subItem) => {
                      const isSubActive = location.pathname === subItem.path;
                      return (
                        <Link
                          key={subItem.path}
                          to={subItem.path}
                          onClick={onClose}
                          style={styles.subLink(isSubActive)}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = isSubActive
                              ? 'rgba(59,130,246,0.18)'
                              : 'rgba(255,255,255,0.04)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = isSubActive
                              ? 'rgba(59,130,246,0.1)'
                              : 'transparent';
                          }}
                        >
                          {subItem.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onClose}
              style={styles.itemLink(isActive)}
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.background = 'transparent';
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={styles.footer}>
        <div style={styles.userCard}>
          <div style={styles.userInfo}>
            <div style={styles.avatar}>
              {user?.name?.charAt(0) || 'T'}
            </div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <p style={styles.userName}>
                {user?.name || 'Turizm ERP'}
              </p>
              <p style={styles.userRole}>
                {user?.role || 'v1.0.0'}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            style={styles.logoutBtn}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239,68,68,0.2)'; e.currentTarget.style.color = '#fca5a5'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; e.currentTarget.style.color = '#94a3b8'; }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <LogOut size={12} />
              <span>Çıkış Yap</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
