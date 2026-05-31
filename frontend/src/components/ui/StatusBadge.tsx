import React from 'react';
import { theme } from '../../theme';

type StatusType = 'success' | 'warning' | 'danger' | 'info' | 'default' | 'ONAYLI' | 'BEKLEMEDE' | 'TAMAMLANAN' | 'IPTAL';

interface StatusBadgeProps { status: StatusType; text?: string; size?: 'sm' | 'md'; }

const statusConfig: Record<string, { color: string; bg: string }> = {
  success: { color: '#059669', bg: '#d1fae5' },
  warning: { color: '#d97706', bg: '#fef3c7' },
  danger: { color: '#dc2626', bg: '#fee2e2' },
  info: { color: '#0284c7', bg: '#e0f2fe' },
  default: { color: '#64748b', bg: '#f1f5f9' },
  ONAYLI: { color: '#059669', bg: '#d1fae5' },
  BEKLEMEDE: { color: '#d97706', bg: '#fef3c7' },
  TAMAMLANAN: { color: '#0284c7', bg: '#e0f2fe' },
  IPTAL: { color: '#dc2626', bg: '#fee2e2' },
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, text, size = 'md' }) => {
  const cfg = statusConfig[status] || statusConfig.default;
  const sizeStyles: React.CSSProperties = size === 'sm'
    ? { padding: '2px 8px', fontSize: theme.typography.xs }
    : { padding: '3px 10px', fontSize: theme.typography.small };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', fontWeight: 500, lineHeight: 1.4,
      borderRadius: theme.borderRadius.full,
      border: `1px solid ${cfg.color}30`,
      color: cfg.color,
      ...sizeStyles,
    }}>
      {text || status}
    </span>
  );
};
export default StatusBadge;
