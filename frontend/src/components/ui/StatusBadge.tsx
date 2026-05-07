import React from 'react';
import { theme } from '../../theme';

type StatusType = 'success' | 'warning' | 'danger' | 'info' | 'default' | 'ONAYLI' | 'BEKLEMEDE' | 'TAMAMLANAN' | 'IPTAL';

interface StatusBadgeProps {
  status: StatusType;
  text?: string;
  size?: 'sm' | 'md';
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, text, size = 'md' }) => {
  const getStatusStyles = (): React.CSSProperties => {
    const base: React.CSSProperties = {
      display: 'inline-flex',
      alignItems: 'center',
      fontWeight: 500,
      borderRadius: theme.borderRadius.full,
      lineHeight: 1,
    };

    // Map application status to color scheme
    const getStatusType = (status: StatusType): 'success' | 'warning' | 'danger' | 'info' | 'default' => {
      switch (status) {
        case 'ONAYLI': return 'success';
        case 'BEKLEMEDE': return 'warning';
        case 'TAMAMLANAN': return 'info';
        case 'IPTAL': return 'danger';
        default: return status as 'success' | 'warning' | 'danger' | 'info' | 'default';
      }
    };

    const statusType = getStatusType(status);

    switch (statusType) {
      case 'success':
        return {
          ...base,
          backgroundColor: theme.colors.successLight,
          color: theme.colors.success,
        };
      case 'warning':
        return {
          ...base,
          backgroundColor: theme.colors.warningLight,
          color: theme.colors.warning,
        };
      case 'danger':
        return {
          ...base,
          backgroundColor: theme.colors.dangerLight,
          color: theme.colors.danger,
        };
      case 'info':
        return {
          ...base,
          backgroundColor: theme.colors.infoLight,
          color: theme.colors.info,
        };
      default:
        return {
          ...base,
          backgroundColor: theme.colors.surface,
          color: theme.colors.textSecondary,
        };
    }
  };

  const sizeStyles: React.CSSProperties = size === 'sm'
    ? { padding: `${theme.spacing.xs} ${theme.spacing.sm}`, fontSize: theme.typography.xs }
    : { padding: `${theme.spacing.xs} ${theme.spacing.md}`, fontSize: theme.typography.small };

  return (
    <span style={{ ...getStatusStyles(), ...sizeStyles }}>
      <span style={{
        width: size === 'sm' ? '6px' : '8px',
        height: size === 'sm' ? '6px' : '8px',
        borderRadius: '50%',
        backgroundColor: 'currentColor',
        marginRight: theme.spacing.sm,
        display: 'inline-block',
      }} />
      {text || status}
    </span>
  );
};

export default StatusBadge;
