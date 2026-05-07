import React from 'react'
import { colors, spacing, borderRadius, typography } from '../../theme'

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options: { value: string; label: string }[]
  fullWidth?: boolean
}

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  options,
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
    fontWeight: 500,
    color: colors.textPrimary,
    fontFamily: typography.fontFamily,
  }

  const selectStyle: React.CSSProperties = {
    width: '100%',
    padding: `${spacing.sm} ${spacing.md}`,
    fontSize: typography.body,
    fontFamily: typography.fontFamily,
    color: colors.textPrimary,
    background: colors.cardBackground,
    border: `1.5px solid ${error ? colors.danger : colors.border}`,
    borderRadius: borderRadius.md,
    outline: 'none',
    cursor: 'pointer',
    appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2364748b' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 12px center',
    paddingRight: '36px',
    boxSizing: 'border-box',
  }

  const errorStyle: React.CSSProperties = {
    fontSize: typography.xs,
    color: colors.danger,
    fontFamily: typography.fontFamily,
  }

  return (
    <div style={wrapperStyle}>
      {label && <label style={labelStyle}>{label}</label>}
      <select
        style={selectStyle}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = colors.primary
          e.currentTarget.style.boxShadow = `0 0 0 3px ${colors.primary}20`
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = error ? colors.danger : colors.border
          e.currentTarget.style.boxShadow = 'none'
        }}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <span style={errorStyle}>{error}</span>}
    </div>
  )
}

export default Select
