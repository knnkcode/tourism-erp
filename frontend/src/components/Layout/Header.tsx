import React from 'react';
import { theme } from '../../theme';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  onMenuClick?: () => void;
  extra?: React.ReactNode;
}

const Header: React.FC<HeaderProps> = ({ title, subtitle, onMenuClick, extra }) => {
  return (
    <header style={{
      padding: `16px 24px`,
      backgroundColor: '#ffffff',
      borderBottom: '1px solid #f1f5f9',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '16px',
      position: 'sticky',
      top: 0,
      zIndex: 40,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.md }}>
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            style={{
              border: `1px solid ${theme.colors.border}`,
              borderRadius: theme.borderRadius.md,
              padding: theme.spacing.sm,
              background: 'transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: theme.colors.textSecondary,
            }}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        )}
        <div>
          {title && (
            <h1 style={{
              margin: 0,
              fontSize: theme.typography.h2,
              fontWeight: 700,
              color: theme.colors.textPrimary,
              lineHeight: 1.2,
            }}>
              {title}
            </h1>
          )}
          {subtitle && (
            <p style={{
              margin: `${theme.spacing.xs} 0 0`,
              fontSize: theme.typography.small,
              color: theme.colors.textLight,
            }}>
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {extra && <div>{extra}</div>}
    </header>
  );
};

export default Header;
