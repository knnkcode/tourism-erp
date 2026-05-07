import React from 'react'
import { colors, spacing, borderRadius, typography, shadows } from '../../theme'

interface StatCardProps {
  title: string
  value: string | number
  icon?: React.ReactNode
  trend?: {
    value: number
    isPositive: boolean
  }
  color?: string
  onClick?: () => void
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  trend,
  color = colors.primary,
  onClick,
}) => {
  const cardStyle: React.CSSProperties = {
    background: colors.cardBackground,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    boxShadow: shadows.sm,
    border: `1px solid ${colors.border}`,
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    transition: 'all 0.2s ease',
    cursor: onClick ? 'pointer' : 'default',
  }

  const leftStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: spacing.xs,
  }

  const titleStyle: React.CSSProperties = {
    fontSize: typography.small,
    color: colors.textLight,
    fontFamily: typography.fontFamily,
    fontWeight: 500,
  }

  const valueStyle: React.CSSProperties = {
    fontSize: '28px',
    fontWeight: 700,
    color: colors.textPrimary,
    fontFamily: typography.fontFamily,
    lineHeight: 1.2,
  }

  const iconWrapperStyle: React.CSSProperties = {
    width: '48px',
    height: '48px',
    borderRadius: borderRadius.md,
    background: `${color}15`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: color,
    fontSize: '24px',
  }

  const trendStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: spacing.xs,
    fontSize: typography.xs,
    fontFamily: typography.fontFamily,
  }

  return (
    <div
      style={cardStyle}
      onClick={onClick}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = shadows.md
        e.currentTarget.style.transform = 'translateY(-2px)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = shadows.sm
        e.currentTarget.style.transform = 'none'
      }}
    >
      <div style={leftStyle}>
        <span style={titleStyle}>{title}</span>
        <span style={valueStyle}>{value}</span>
        {trend && (
          <span style={{ ...trendStyle, color: trend.isPositive ? colors.success : colors.danger }}>
            {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
          </span>
        )}
      </div>
      {icon && <div style={iconWrapperStyle}>{icon}</div>}
    </div>
  )
}

export default StatCard
