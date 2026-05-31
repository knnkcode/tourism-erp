import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { theme } from '../../theme';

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

const Sidebar: React.FC<SidebarProps> = ({ onClose }) => {
  const location = useLocation();
  const { user, logout, hasRole } = useAuth();
  const [vehiclesExpanded, setVehiclesExpanded] = useState(false);
  const [rentalsExpanded, setRentalsExpanded] = useState(false);

  const navItems: NavItem[] = [
    { path: '/', label: 'Dashboard', icon: <i className="fas fa-chart-bar" />, roles: ['SUPER_ADMIN', 'OPERATOR'] },
    { path: '/vehicles', label: 'Araçlar', icon: <i className="fas fa-truck" />, roles: ['SUPER_ADMIN', 'OPERATOR'] },
    { path: '/tours', label: 'Vip Turlar', hasSubmenu: true, icon: <i className="fas fa-shuttle-van" />, roles: ['SUPER_ADMIN', 'OPERATOR'] },
    { path: '/guests', label: 'Müşteri Rehberi', icon: <i className="fas fa-address-book" />, roles: ['SUPER_ADMIN', 'OPERATOR'] },
    { path: '/drivers', label: 'Şoförler', icon: <i className="fas fa-user-tie" />, roles: ['SUPER_ADMIN', 'OPERATOR'] },
    { path: '/rentals', label: 'Rent A Car', hasSubmenu: true, icon: <i className="fas fa-key" />, roles: ['SUPER_ADMIN', 'OPERATOR'] },
    { path: '/hotel', label: 'Otel Rezervasyonu', icon: <i className="fas fa-hotel" />, roles: ['SUPER_ADMIN', 'OPERATOR'] },
    { path: '/tour', label: 'Yurtdışı Tur', icon: <i className="fas fa-globe" />, roles: ['SUPER_ADMIN', 'OPERATOR'] },
    { path: '/users', label: 'Kullanıcılar', icon: <i className="fas fa-users-cog" />, roles: ['SUPER_ADMIN'] },
    { path: '/permissions', label: 'Yetki Matrisi', icon: <i className="fas fa-shield-alt" />, roles: ['SUPER_ADMIN'] },
    { path: '/activity-logs', label: 'Aktivite Logları', icon: <i className="fas fa-history" />, roles: ['SUPER_ADMIN'] },
    { path: '/reports', label: 'Raporlar', icon: <i className="fas fa-chart-line" />, roles: ['SUPER_ADMIN'] },
  ];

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

  return (
    <div style={{
      width: '260px',
      minWidth: '260px',
      background: theme.colors.sidebarBg,
      color: theme.colors.white,
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      position: 'sticky',
      top: 0,
      overflowY: 'auto',
    }}>
      {/* Logo */}
      <div style={{
        padding: theme.spacing.lg,
        borderBottom: `1px solid ${theme.colors.sidebarHeaderBg}`,
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: theme.spacing.md,
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: theme.borderRadius.md,
            backgroundColor: theme.colors.primary,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
          }}>
            ✈️
          </div>
          <div>
            <h1 style={{
              margin: 0,
              fontSize: theme.typography.h3,
              fontWeight: 700,
              color: theme.colors.white,
              lineHeight: 1.2,
            }}>
              Turizm ERP
            </h1>
            <p style={{
              margin: 0,
              fontSize: theme.typography.xs,
              color: theme.colors.textMuted,
            }}>
              Yönetim Sistemi
            </p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: theme.spacing.md,
              right: theme.spacing.md,
              background: 'none',
              border: 'none',
              color: theme.colors.textLight,
              fontSize: '20px',
              cursor: 'pointer',
            }}
          >
            ×
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav style={{
        flex: 1,
        padding: `${theme.spacing.md} ${theme.spacing.sm}`,
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing.xs,
      }}>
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
                  style={{
                    width: '100%',
                    padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                    borderRadius: theme.borderRadius.md,
                    border: 'none',
                    background: isActive ? theme.colors.sidebarActive : 'transparent',
                    color: isActive ? theme.colors.white : theme.colors.textLight,
                    fontSize: theme.typography.body,
                    fontWeight: isActive ? 600 : 400,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: theme.spacing.sm,
                    transition: `all ${theme.transitions.fast}`,
                    fontFamily: theme.typography.fontFamily,
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) e.currentTarget.style.background = theme.colors.sidebarHover;
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm }}>
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                  <span style={{
                    fontSize: '10px',
                    transition: `transform ${theme.transitions.fast}`,
                    transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                  }}>
                    ▼
                  </span>
                </button>
                {isExpanded && (
                  <div style={{
                    marginLeft: theme.spacing.lg,
                    marginTop: theme.spacing.xs,
                    marginBottom: theme.spacing.sm,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: theme.spacing.xs,
                  }}>
                    {subItems.map((subItem) => {
                      const isSubActive = location.pathname === subItem.path;
                      return (
                        <Link
                          key={subItem.path}
                          to={subItem.path}
                          onClick={onClose}
                          style={{
                            padding: `${theme.spacing.xs} ${theme.spacing.md}`,
                            borderRadius: theme.borderRadius.sm,
                            color: isSubActive ? theme.colors.primary : theme.colors.textLight,
                            fontSize: theme.typography.small,
                            textDecoration: 'none',
                            display: 'block',
                            fontWeight: isSubActive ? 600 : 400,
                            transition: `all ${theme.transitions.fast}`,
                            backgroundColor: isSubActive ? `${theme.colors.primary}15` : 'transparent',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = isSubActive
                              ? `${theme.colors.primary}25`
                              : theme.colors.sidebarHover;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = isSubActive
                              ? `${theme.colors.primary}15`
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
              style={{
                padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                borderRadius: theme.borderRadius.md,
                color: isActive ? theme.colors.white : theme.colors.textLight,
                fontSize: theme.typography.body,
                fontWeight: isActive ? 600 : 400,
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: theme.spacing.sm,
                backgroundColor: isActive ? theme.colors.sidebarActive : 'transparent',
                transition: `all ${theme.transitions.fast}`,
              }}
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.background = theme.colors.sidebarHover;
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
      <div style={{
        padding: theme.spacing.md,
        borderTop: `1px solid ${theme.colors.sidebarHeaderBg}`,
      }}>
        <div style={{
          padding: theme.spacing.md,
          backgroundColor: `${theme.colors.sidebarHeaderBg}80`,
          borderRadius: theme.borderRadius.md,
          display: 'flex',
          flexDirection: 'column',
          gap: theme.spacing.sm,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: theme.borderRadius.sm,
              backgroundColor: theme.colors.primary, display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '16px', fontWeight: 700, color: theme.colors.white,
            }}>
              {user?.name?.charAt(0) || 'T'}
            </div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <p style={{ margin: 0, fontSize: theme.typography.small, fontWeight: 600, color: theme.colors.white, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.name || 'Turizm ERP'}
              </p>
              <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textMuted }}>
                {user?.role || 'v1.0.0'}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            style={{
              width: '100%', padding: `${theme.spacing.xs} ${theme.spacing.sm}`,
              fontSize: theme.typography.xs, color: theme.colors.textLight,
              background: `${theme.colors.danger}20`, border: `1px solid ${theme.colors.danger}40`,
              borderRadius: theme.borderRadius.sm, cursor: 'pointer',
              fontFamily: theme.typography.fontFamily, textAlign: 'center',
            }}
          >
            Çıkış Yap
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
