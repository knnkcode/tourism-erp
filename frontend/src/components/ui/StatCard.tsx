import React from 'react';
import { theme } from '../../theme';

interface StatCardProps {
  title: string; value: string | number; color?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'textPrimary' | 'textLight';
  icon?: React.ReactNode; size?: 'sm' | 'md'; onClick?: () => void;
}

const colorMap: Record<string, string> = {
  primary: theme.colors.primary, success: theme.colors.success, warning: theme.colors.warning,
  danger: theme.colors.danger, info: theme.colors.info, textPrimary: theme.colors.textPrimary, textLight: theme.colors.textLight,
};

export const StatCard: React.FC<StatCardProps> = ({ title, value, color = 'primary', icon, size = 'md', onClick }) => {
  const valColor = colorMap[color] || theme.colors.primary;
  const padding = size === 'sm' ? '14px' : '20px';
  const valSize = size === 'sm' ? '20px' : '26px';
  return (
    <div style={{
      backgroundColor: '#ffffff', borderRadius: '10px',
      border: '1px solid #e2e8f0', padding,
      minWidth: 0, cursor: onClick ? 'pointer' : undefined,
      transition: 'all 0.2s ease',
      boxShadow: '0 1px 3px 0 rgba(0,0,0,0.04)',
    }} onClick={onClick}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
        <div>
          <p style={{
            margin: 0, fontSize: '11px', color: '#64748b',
            fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em',
          }}>{title}</p>
          <p style={{
            margin: '4px 0 0', fontSize: valSize, fontWeight: 700,
            color: valColor, lineHeight: 1.1, letterSpacing: '-0.02em',
          }}>{value}</p>
        </div>
        {icon && <span style={{ fontSize: '22px', opacity: 0.6, lineHeight: 1 }}>{icon}</span>}
      </div>
    </div>
  );
};

export default StatCard;
