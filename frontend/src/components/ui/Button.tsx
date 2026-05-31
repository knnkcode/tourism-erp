import React from 'react'
import { theme } from '../../theme'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline'
  size?: 'sm' | 'md' | 'lg' | 'icon'
  loading?: boolean
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary', size = 'md', loading = false, children, style, disabled, ...props
}) => {
  const getVariantStyles = (): React.CSSProperties => {
    const base: React.CSSProperties = {
      cursor: disabled || loading ? 'not-allowed' : 'pointer',
      opacity: disabled || loading ? 0.4 : 1,
      fontFamily: theme.typography.fontFamily, fontWeight: 500,
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      gap: theme.spacing.sm, transition: `all ${theme.transitions.fast}`,
      whiteSpace: 'nowrap', lineHeight: 1, letterSpacing: '0.01em',
    }
    switch (variant) {
      case 'primary':
        return {
          ...base,
          backgroundColor: theme.colors.cardBackground,
          color: theme.colors.primary,
          border: `1px solid ${theme.colors.primary}`,
        }
      case 'secondary':
        return {
          ...base,
          backgroundColor: theme.colors.cardBackground,
          color: theme.colors.secondary,
          border: `1px solid ${theme.colors.secondary}`,
        }
      case 'danger':
        return {
          ...base,
          backgroundColor: theme.colors.cardBackground,
          color: theme.colors.danger,
          border: `1px solid ${theme.colors.danger}`,
        }
      case 'ghost':
        return {
          ...base,
          backgroundColor: 'transparent',
          color: theme.colors.textSecondary,
          border: 'none',
        }
      case 'outline':
        return {
          ...base,
          backgroundColor: theme.colors.cardBackground,
          color: theme.colors.textPrimary,
          border: `1px solid ${theme.colors.border}`,
        }
      default:
        return base
    }
  }

  const getSizeStyles = (): React.CSSProperties => {
    if (size === 'icon') {
      return { width: '34px', height: '34px', padding: 0, fontSize: theme.typography.body, borderRadius: theme.borderRadius.md }
    }
    switch (size) {
      case 'sm':
        return { padding: '5px 10px', fontSize: theme.typography.small, borderRadius: theme.borderRadius.md }
      case 'lg':
        return { padding: '9px 18px', fontSize: theme.typography.body, borderRadius: theme.borderRadius.md }
      default:
        return { padding: '7px 14px', fontSize: theme.typography.body, borderRadius: theme.borderRadius.md }
    }
  }

  return (
    <button
      style={{ ...getVariantStyles(), ...getSizeStyles(), ...style }}
      disabled={disabled || loading}
      onMouseEnter={(e) => {
        if (!disabled && !loading) {
          const v = variant
          if (v === 'ghost') { e.currentTarget.style.backgroundColor = theme.colors.surface }
          else if (v === 'outline') { e.currentTarget.style.borderColor = theme.colors.textLight }
          else { e.currentTarget.style.backgroundColor = `${theme.colors.primary}08` }
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled && !loading) {
          const v = variant
          if (v === 'ghost') { e.currentTarget.style.backgroundColor = 'transparent' }
          else if (v === 'outline') { e.currentTarget.style.borderColor = theme.colors.border }
          else { e.currentTarget.style.backgroundColor = theme.colors.cardBackground }
        }
      }}
      {...props}
    >
      {loading ? (
        <span style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      ) : children}
    </button>
  )
}
export default Button
