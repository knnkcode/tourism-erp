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
  return (
    <div style={{ backgroundColor: theme.colors.cardBackground, borderRadius: theme.borderRadius.lg, border: `1px solid ${theme.colors.border}`, padding: size === 'sm' ? theme.spacing.md : `${theme.spacing.lg} ${theme.spacing.lg}`, minWidth: 0, cursor: onClick ? 'pointer' : undefined, transition: onClick ? 'box-shadow 0.2s ease' : undefined }} onClick={onClick}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: theme.spacing.sm }}>
        <div>
          <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{title}</p>
          <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: size === 'sm' ? theme.typography.h3 : theme.typography.h2, fontWeight: 700, color: valColor }}>{value}</p>
        </div>
        {icon && <span style={{ fontSize: '24px', opacity: 0.7, lineHeight: 1 }}>{icon}</span>}
      </div>
    </div>
  );
};

export default StatCard;
