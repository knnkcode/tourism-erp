import React from 'react';
import { theme } from '../../theme';

interface CardProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  extra?: React.ReactNode;
  style?: React.CSSProperties;
  padding?: 'sm' | 'md' | 'lg';
  noPadding?: boolean;
  shadow?: 'sm' | 'md' | 'lg' | 'xl' | 'none';
}

const Card: React.FC<CardProps> = ({ children, title, subtitle, extra, style, padding = 'md', noPadding = false, shadow = 'md' }) => {
  const getPadding = (): string => {
    switch (padding) {
      case 'sm': return theme.spacing.sm;
      case 'lg': return theme.spacing.lg;
      default: return theme.spacing.md;
    }
  };

  const getShadow = (): string => {
    switch (shadow) {
      case 'sm': return theme.shadows.sm;
      case 'lg': return theme.shadows.lg;
      case 'xl': return theme.shadows.xl;
      case 'none': return 'none';
      default: return theme.shadows.md;
    }
  };

  return (
    <div
      style={{
        backgroundColor: theme.colors.cardBackground,
        borderRadius: theme.borderRadius.lg,
        boxShadow: getShadow(),
        overflow: 'hidden',
        ...style,
      }}
    >
      {(title || extra) && (
        <div style={{
          padding: `${theme.spacing.md} ${theme.spacing.lg}`,
          borderBottom: `1px solid ${theme.colors.borderLight}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div>
            {title && (
              <h3 style={{
                margin: 0,
                fontSize: theme.typography.h3,
                fontWeight: 600,
                color: theme.colors.textPrimary,
              }}>
                {title}
              </h3>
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
          {extra && <div>{extra}</div>}
        </div>
      )}
      <div style={{
        padding: noPadding ? 0 : getPadding(),
      }}>
        {children}
      </div>
    </div>
  );
};

export default Card;
