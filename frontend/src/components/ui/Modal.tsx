import React, { useEffect } from 'react';
import { theme } from '../../theme';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = 'md',
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const getSize = (): React.CSSProperties => {
    switch (size) {
      case 'sm': return { width: '400px' };
      case 'lg': return { width: '800px' };
      case 'xl': return { width: '1000px' };
      default: return { width: '600px' };
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: theme.colors.overlay,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: theme.zIndex.modal,
        padding: theme.spacing.md,
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: theme.colors.cardBackground,
          borderRadius: theme.borderRadius.lg,
          boxShadow: theme.shadows.xl,
          ...getSize(),
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          animation: 'fadeIn 0.2s ease-out',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div style={{
            padding: `${theme.spacing.lg} ${theme.spacing.lg} ${theme.spacing.md}`,
            borderBottom: `1px solid ${theme.colors.border}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <h3 style={{
              margin: 0,
              fontSize: theme.typography.h3,
              fontWeight: 600,
              color: theme.colors.textPrimary,
            }}>{title}</h3>
            <button
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '20px',
                cursor: 'pointer',
                color: theme.colors.textLight,
                padding: theme.spacing.xs,
                lineHeight: 1,
              }}
            >
              ×
            </button>
          </div>
        )}
        <div style={{
          padding: theme.spacing.lg,
          overflowY: 'auto',
          flex: 1,
        }}>
          {children}
        </div>
        {footer && (
          <div style={{
            padding: `${theme.spacing.md} ${theme.spacing.lg}`,
            borderTop: `1px solid ${theme.colors.border}`,
            display: 'flex',
            justifyContent: 'flex-end',
            gap: theme.spacing.sm,
          }}>
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
