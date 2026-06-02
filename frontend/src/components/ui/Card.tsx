import React from 'react';
import { theme } from '../../theme';

interface CardProps {
  children: React.ReactNode; title?: string; subtitle?: string; extra?: React.ReactNode;
  style?: React.CSSProperties; padding?: 'sm' | 'md' | 'lg'; noPadding?: boolean; shadow?: 'sm' | 'md' | 'lg' | 'xl' | 'none';
}

const PADDINGS: Record<string, string> = { sm: '12px', md: '16px', lg: '24px' };
const SHADOWS: Record<string, string> = {
  sm: '0 1px 2px 0 rgba(0,0,0,0.04)',
  md: '0 4px 6px -1px rgba(0,0,0,0.06)',
  lg: '0 10px 15px -3px rgba(0,0,0,0.08)',
  xl: '0 20px 25px -5px rgba(0,0,0,0.1)',
  none: 'none',
};

const Card: React.FC<CardProps> = ({ children, title, subtitle, extra, style, padding = 'md', noPadding = false, shadow = 'none' }) => {
  return (
    <div style={{
      backgroundColor: '#ffffff', borderRadius: '10px',
      boxShadow: SHADOWS[shadow] || '0 1px 3px 0 rgba(0,0,0,0.04)',
      border: '1px solid #e2e8f0', overflow: 'hidden', ...style,
    }}>
      {(title || extra) && (
        <div style={{
          padding: '14px 20px', borderBottom: '1px solid #f1f5f9',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            {title && <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#0f172a' }}>{title}</h3>}
            {subtitle && <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748b' }}>{subtitle}</p>}
          </div>
          {extra && <div>{extra}</div>}
        </div>
      )}
      <div style={{ padding: noPadding ? 0 : (PADDINGS[padding] || '16px') }}>{children}</div>
    </div>
  );
};

export default Card;
