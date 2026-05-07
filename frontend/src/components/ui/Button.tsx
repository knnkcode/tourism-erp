import React from 'react'
import { colors, spacing, borderRadius, typography, transitions } from '../../theme'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  icon?: React.ReactNode
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  style,
  disabled,
  ...props
}) => {
  const getVariantStyles = (): React.CSSProperties => {
    const base: React.CSSProperties = {
      border: 'none',
      cursor: disabled || loading ? 'not-allowed' : 'pointer',
      opacity: disabled || loading ? 0.6 : 1,
      fontFamily: typography.fontFamily,
      fontWeight: 500,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      transition: `all ${transitions.fast}`,
    }

    switch (variant) {
      case 'primary':
        return { ...base, backgroundColor: colors.primary, color: colors.white }
      case 'secondary':
        return { ...base, backgroundColor: colors.secondary, color: colors.white }
      case 'danger':
        return { ...base, backgroundColor: colors.danger, color: colors.white }
      case 'ghost':
        return { ...base, backgroundColor: 'transparent', color: colors.textPrimary }
      case 'outline':
        return { ...base, backgroundColor: 'transparent', color: colors.primary, border: `1px solid ${colors.primary}` }
      default:
        return base
    }
  }

  const getSizeStyles = (): React.CSSProperties => {
    switch (size) {
      case 'sm':
        return { padding: `${spacing.xs} ${spacing.sm}`, fontSize: typography.small, borderRadius: borderRadius.sm }
      case 'lg':
        return { padding: `${spacing.md} ${spacing.lg}`, fontSize: typography.body, borderRadius: borderRadius.md }
      default: // md
        return { padding: `${spacing.sm} ${spacing.md}`, fontSize: typography.body, borderRadius: borderRadius.md }
    }
  }

  return (
    <button
      style={{ ...getVariantStyles(), ...getSizeStyles(), ...style }}
      disabled={disabled || loading}
      onMouseEnter={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.opacity = '0.9'
          e.currentTarget.style.transform = 'translateY(-1px)'
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.opacity = disabled || loading ? '0.6' : '1'
        e.currentTarget.style.transform = 'none'
      }}
      {...props}
    >
      {loading ? (
        <span style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      ) : icon}
      {children}
    </button>
  )
}

export default Button
