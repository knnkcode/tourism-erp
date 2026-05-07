import React from 'react'
import { colors, spacing, borderRadius, typography } from '../../theme'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: React.ReactNode
  fullWidth?: boolean
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  fullWidth = true,
  style,
  ...props
}) => {
  const wrapperStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing.xs,
    width: fullWidth ? '100%' : 'auto',
  }

  const labelStyle: React.CSSProperties = {
    fontSize: typography.small,
    fontWeight: 600,
    color: colors.textSecondary,
    fontFamily: typography.fontFamily,
  }

  const inputWrapperStyle: React.CSSProperties = {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: `${spacing.sm} ${spacing.lg}`,
    paddingLeft: icon ? '40px' : spacing.lg,
    fontSize: typography.body,
    fontFamily: typography.fontFamily,
    color: colors.textPrimary,
    background: colors.cardBackground,
    border: `1.5px solid ${error ? colors.danger : colors.border}`,
    borderRadius: borderRadius.md,
    outline: 'none',
    transition: 'all 0.2s ease',
    boxSizing: 'border-box',
  }

  const iconStyle: React.CSSProperties = {
    position: 'absolute',
    left: spacing.sm,
    color: colors.textLight,
    display: 'flex',
    alignItems: 'center',
  }

  const errorStyle: React.CSSProperties = {
    fontSize: typography.xs,
    color: colors.danger,
    fontFamily: typography.fontFamily,
  }

  return (
    <div style={wrapperStyle}>
      {label && <label style={labelStyle}>{label}</label>}
      <div style={inputWrapperStyle}>
        {icon && <span style={iconStyle}>{icon}</span>}
        <input
          style={{ ...inputStyle, ...style }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = colors.primary
            e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}20`
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = error ? colors.danger : colors.border
            e.currentTarget.style.boxShadow = 'none'
          }}
          {...props}
        />
      </div>
      {error && <span style={errorStyle}>{error}</span>}
    </div>
  )
}

export default Input
