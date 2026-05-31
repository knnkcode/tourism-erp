import React from 'react'
import { theme } from '../../theme'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string; error?: string; icon?: React.ReactNode; fullWidth?: boolean;
}

export const Input: React.FC<InputProps> = ({ label, error, icon, fullWidth = true, style, ...props }) => {
  const wrapperStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: theme.spacing.xs, width: fullWidth ? '100%' : 'auto' }
  const labelStyle: React.CSSProperties = { fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary, fontFamily: theme.typography.fontFamily }
  const inputWrapperStyle: React.CSSProperties = { position: 'relative', display: 'flex', alignItems: 'center' }
  const inputStyle: React.CSSProperties = {
    width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`, paddingLeft: icon ? '40px' : theme.spacing.md,
    fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily, color: theme.colors.textPrimary,
    background: theme.colors.cardBackground, border: `1px solid ${error ? theme.colors.danger : theme.colors.border}`,
    borderRadius: theme.borderRadius.md, outline: 'none', transition: 'all 0.2s ease', boxSizing: 'border-box',
  }
  const iconStyle: React.CSSProperties = { position: 'absolute', left: theme.spacing.sm, color: theme.colors.textLight, display: 'flex', alignItems: 'center' }
  const errorStyle: React.CSSProperties = { fontSize: theme.typography.xs, color: theme.colors.danger, fontFamily: theme.typography.fontFamily }
  return (
    <div style={wrapperStyle}>
      {label && <label style={labelStyle}>{label}</label>}
      <div style={inputWrapperStyle}>
        {icon && <span style={iconStyle}>{icon}</span>}
        <input
          style={{ ...inputStyle, ...style }}
          onFocus={(e) => { e.currentTarget.style.borderColor = theme.colors.primary; e.currentTarget.style.boxShadow = `0 0 0 2px ${theme.colors.primary}15` }}
          onBlur={(e) => { e.currentTarget.style.borderColor = error ? theme.colors.danger : theme.colors.border; e.currentTarget.style.boxShadow = 'none' }}
          {...props}
        />
      </div>
      {error && <span style={errorStyle}>{error}</span>}
    </div>
  )
}
export default Input
