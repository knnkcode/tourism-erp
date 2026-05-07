import React from 'react';
import { theme } from '../../theme';

export interface Column<T = Record<string, any>> {
  key: string;
  title: string;
  render?: (record: T, index: number) => React.ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

export interface TableProps<T = Record<string, any>> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyText?: string;
  onRowClick?: (record: T) => void;
  keyExtractor?: (record: T) => string | number;
}

function Table<T = Record<string, any>>({ columns, data, loading = false, emptyText = 'Veri bulunamadı', onRowClick, keyExtractor }: TableProps<T>) {
  if (loading) {
    return (
      <div style={{
        padding: theme.spacing.xxl,
        textAlign: 'center',
        color: theme.colors.textLight,
        fontSize: theme.typography.body,
      }}>
        Yükleniyor...
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div style={{
        padding: theme.spacing.xxl,
        textAlign: 'center',
        color: theme.colors.textLight,
        fontSize: theme.typography.body,
      }}>
        {emptyText}
      </div>
    );
  }

  return (
    <div style={{
      overflowX: 'auto',
      borderRadius: theme.borderRadius.lg,
      border: `1px solid ${theme.colors.border}`,
      backgroundColor: theme.colors.cardBackground,
    }}>
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        fontSize: theme.typography.body,
      }}>
        <thead>
          <tr style={{
            backgroundColor: theme.colors.surface,
            borderBottom: `2px solid ${theme.colors.border}`,
          }}>
            {columns.map((col) => (
              <th
                key={col.key as React.Key}
                style={{
                  padding: `${theme.spacing.md} ${theme.spacing.lg}`,
                  textAlign: 'left',
                  fontWeight: 600,
                  fontSize: theme.typography.small,
                  color: theme.colors.textSecondary,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  width: col.width,
                }}
              >
                {col.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((record, index) => {
            if (!record) return null;
            return (
            <tr
              key={keyExtractor ? keyExtractor(record) : index}
              onClick={() => onRowClick?.(record)}
              style={{
                borderBottom: `1px solid ${theme.colors.borderLight}`,
                transition: `background-color ${theme.transitions.fast}`,
                cursor: onRowClick ? 'pointer' : 'default',
                backgroundColor: index % 2 === 0 ? theme.colors.cardBackground : theme.colors.surface,
              }}
              onMouseEnter={(e) => {
                if (onRowClick) e.currentTarget.style.backgroundColor = theme.colors.surfaceHover;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = index % 2 === 0 ? theme.colors.cardBackground : theme.colors.surface;
              }}
            >
              {columns.map((col) => (
                <td
                  key={col.key as React.Key}
                  style={{
                    padding: `${theme.spacing.md} ${theme.spacing.lg}`,
                    color: theme.colors.textPrimary,
                  }}
                >
                  {col.render
                    ? col.render(record as T, index)
                    : (record as Record<string, any>)[col.key as string]}
                </td>
              ))}
            </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
