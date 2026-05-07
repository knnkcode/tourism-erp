import React from 'react';
import Modal from './Modal';
import Button from './Button';
import { theme } from '../../theme';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'primary' | 'danger' | 'outline';
  onConfirm: () => void;
  onCancel: () => void;
}

const btnVariant: Record<string, 'primary' | 'danger' | 'ghost' | 'secondary' | 'outline'> = {
  primary: 'primary',
  danger: 'danger',
  outline: 'outline'
};

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen, title, message, confirmText = 'Evet', cancelText = 'İptal',
  variant = 'primary', onConfirm, onCancel
}) => (
  <Modal isOpen={isOpen} onClose={onCancel} title={title} size="sm"
    footer={
      <>
        <Button variant="ghost" onClick={onCancel}>{cancelText}</Button>
        <Button variant={btnVariant[variant] || 'primary'} onClick={onConfirm}>{confirmText}</Button>
      </>
    }>
    <p style={{ margin: 0, fontSize: theme.typography.body, color: theme.colors.textSecondary, lineHeight: 1.6 }}>
      {message}
    </p>
  </Modal>
);

interface AlertModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onClose: () => void;
}

const AlertModal: React.FC<AlertModalProps> = ({ isOpen, title, message, onClose }) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm"
    footer={
      <Button variant="primary" onClick={onClose}>Tamam</Button>
    }>
    <p style={{ margin: 0, fontSize: theme.typography.body, color: theme.colors.textSecondary, lineHeight: 1.6 }}>
      {message}
    </p>
  </Modal>
);

export { ConfirmModal, AlertModal };
