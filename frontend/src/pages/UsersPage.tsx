import React, { useState, useEffect } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import api from '../services/api';
import { theme } from '../theme';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Modal from '../components/ui/Modal';
import Table, { Column } from '../components/ui/Table';
import Card from '../components/ui/Card';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { toast } from 'sonner';
import { User, UserRole } from '../types';
import { useAuth } from '../context/AuthContext';

const roleLabels: Record<UserRole, string> = {
  SUPER_ADMIN: 'Süper Yönetici',
  OPERATOR: 'Operatör',
  DRIVER: 'Şoför',
};

const roleColors: Record<UserRole, string> = {
  SUPER_ADMIN: '#ef4444',
  OPERATOR: '#3b82f6',
  DRIVER: '#10b981',
};

function UsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form, setForm] = useState({
    username: '', email: '', password: '', name: '', phone: '', role: 'OPERATOR' as UserRole, active: true,
  });
  const [confirmAction, setConfirmAction] = useState<{ show: boolean; title: string; message: string; onConfirm: () => void }>({
    show: false, title: '', message: '', onConfirm: () => {},
  });

  const loadUsers = () => {
    api.get('/users')
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setUsers(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => { loadUsers(); }, []);

  const handleSubmit = () => {
    if (!form.username || !form.email || !form.password || !form.name) {
      toast.warning('Kullanıcı adı, e-posta, şifre ve ad gereklidir!');
      return;
    }
    api.post('/users', form)
      .then(() => {
        setShowForm(false);
        setForm({ username: '', email: '', password: '', name: '', phone: '', role: 'OPERATOR', active: true });
        loadUsers();
        toast.success('Kullanıcı başarıyla eklendi');
      })
      .catch(err => toast.error(err.response?.data?.message || err.message));
  };

  const [newPassword, setNewPassword] = useState('');

  const handleUpdate = () => {
    if (!editingUser) return;
    const payload: Record<string, any> = {
      name: editingUser.name,
      email: editingUser.email,
      username: editingUser.username,
      phone: editingUser.phone,
      role: editingUser.role,
      active: editingUser.active,
    };
    if (newPassword) {
      if (newPassword.length < 6) {
        toast.warning('Şifre en az 6 karakter olmalıdır!');
        return;
      }
      payload.password = newPassword;
    }
    api.put(`/users/${editingUser.id}`, payload)
      .then(() => {
        loadUsers();
        setEditingUser(null);
        setNewPassword('');
        toast.success('Kullanıcı başarıyla güncellendi');
      })
      .catch(err => toast.error(err.response?.data?.message || err.message));
  };

  const handleEditOpen = (user: User) => {
    setEditingUser(user);
    setNewPassword('');
  };

  const handleDelete = (id: number) => {
    setConfirmAction({
      show: true,
      title: 'Silme Onayı',
      message: 'Bu kullanıcıyı silmek istediğinizden emin misiniz?',
      onConfirm: () => {
        api.delete(`/users/${id}`)
          .then(() => {
            loadUsers();
            toast.success('Kullanıcı başarıyla silindi');
          })
          .catch(err => toast.error(err.response?.data?.message || err.message));
      },
    });
  };

  const columns: Column<any>[] = [
    {
      key: 'index', title: '#', width: '60px',
      render: (_, idx: number) => (
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: '32px', height: '32px', borderRadius: theme.borderRadius.sm,
          background: theme.colors.surface, fontSize: theme.typography.xs, fontWeight: 600, color: theme.colors.textLight,
        }}>{idx + 1}</span>
      ),
    },
    {
      key: 'name', title: 'Kullanıcı',
      render: (u: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.md }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: theme.borderRadius.md,
            background: `${roleColors[u.role as UserRole]}20`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: '18px', color: roleColors[u.role as UserRole],
          }}>
            {u.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <div style={{ fontWeight: 600, color: theme.colors.textPrimary }}>{u.name}</div>
            <div style={{ fontSize: theme.typography.xs, color: theme.colors.textLight, marginTop: '2px' }}>
              @{u.username}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'email', title: 'E-posta',
      render: (u: any) => (
        <span style={{ color: theme.colors.textSecondary, fontSize: theme.typography.small }}>
          {u.email}
        </span>
      ),
    },
    {
      key: 'phone', title: 'Telefon', width: '140px',
      render: (u: any) => (
        <span style={{ color: theme.colors.textSecondary, fontSize: theme.typography.small }}>
          {u.phone || '—'}
        </span>
      ),
    },
    {
      key: 'role', title: 'Rol', width: '150px',
      render: (u: any) => (
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: '6px',
          padding: '4px 12px', borderRadius: theme.borderRadius.full,
          fontSize: theme.typography.xs, fontWeight: 600,
          color: roleColors[u.role as UserRole],
          backgroundColor: `${roleColors[u.role as UserRole]}15`,
        }}>
          <span style={{
            width: '8px', height: '8px', borderRadius: '50%',
            backgroundColor: roleColors[u.role as UserRole],
          }} />
          {roleLabels[u.role as UserRole]}
        </span>
      ),
    },
    {
      key: 'active', title: 'Durum', width: '100px',
      render: (u: any) => (
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: '6px',
          padding: '4px 12px', borderRadius: theme.borderRadius.full,
          fontSize: theme.typography.xs, fontWeight: 600,
          color: u.active ? '#10b981' : '#94a3b8',
          backgroundColor: u.active ? '#10b98115' : '#94a3b815',
        }}>
          <span style={{
            width: '8px', height: '8px', borderRadius: '50%',
            backgroundColor: u.active ? '#10b981' : '#94a3b8',
          }} />
          {u.active ? 'Aktif' : 'Pasif'}
        </span>
      ),
    },
    {
      key: 'actions', title: 'İşlemler', width: '120px',
      render: (u: any) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => handleEditOpen(u)}
            title="Düzenle"
            style={{
              width: '32px', height: '32px', borderRadius: '6px',
              border: '1px solid #e2e8f0', background: '#ffffff',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              color: '#64748b', cursor: 'pointer', transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#059669'; e.currentTarget.style.borderColor = '#a7f3d0'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.color = '#64748b'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
          >
            <Pencil size={15} />
          </button>
          {currentUser?.id !== u.id && (
            <button
              onClick={() => handleDelete(u.id)}
              title="Sil"
              style={{
                width: '32px', height: '32px', borderRadius: '6px',
                border: '1px solid #e2e8f0', background: '#ffffff',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                color: '#64748b', cursor: 'pointer', transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#dc2626'; e.currentTarget.style.borderColor = '#fecaca'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.color = '#64748b'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.lg, animation: 'fadeIn 0.3s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: theme.typography.h2, fontWeight: 700, color: theme.colors.textPrimary }}>
            👥 Kullanıcı Yönetimi
          </h1>
          <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.small, color: theme.colors.textLight }}>
            Sistem kullanıcılarını görüntüleyin ve yönetin
          </p>
        </div>
        <Button variant="primary" onClick={() => setShowForm(true)}>
          ➕ Yeni Kullanıcı
        </Button>
      </div>

      <Card padding="sm" noPadding>
        <Table
          columns={columns}
          data={users}
          loading={loading}
          emptyText="Henüz kullanıcı eklenmemiş"
        />
      </Card>

      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title="Yeni Kullanıcı Ekle"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowForm(false)}>İptal</Button>
            <Button variant="primary" onClick={handleSubmit}>Kaydet</Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
            <Input
              label="Kullanıcı Adı *"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="Kullanıcı adı girin"
            />
            <Input
              label="E-posta *"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="ornek@mail.com"
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
            <Input
              label="Ad Soyad *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ad soyad girin"
            />
            <Input
              label="Telefon"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="0555 123 4567"
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
            <Input
              label="Şifre *"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="En az 6 karakter"
            />
            <Select
              label="Rol"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
              options={[
                { value: 'SUPER_ADMIN', label: 'Süper Yönetici' },
                { value: 'OPERATOR', label: 'Operatör' },
                { value: 'DRIVER', label: 'Şoför' },
              ]}
            />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={!!editingUser}
        onClose={() => { setEditingUser(null); setNewPassword(''); }}
        title="Kullanıcı Düzenle"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => { setEditingUser(null); setNewPassword(''); }}>İptal</Button>
            <Button variant="primary" onClick={handleUpdate}>Güncelle</Button>
          </>
        }
      >
        {editingUser && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
              <Input
                label="Kullanıcı Adı"
                value={editingUser.username}
                onChange={(e) => setEditingUser({ ...editingUser, username: e.target.value })}
              />
              <Input
                label="E-posta"
                type="email"
                value={editingUser.email}
                onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
              <Input
                label="Ad Soyad"
                value={editingUser.name}
                onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
              />
              <Input
                label="Telefon"
                value={editingUser.phone}
                onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
              <Select
                label="Rol"
                value={editingUser.role}
                onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as UserRole })}
                options={[
                  { value: 'SUPER_ADMIN', label: 'Süper Yönetici' },
                  { value: 'OPERATOR', label: 'Operatör' },
                  { value: 'DRIVER', label: 'Şoför' },
                ]}
              />
              <Select
                label="Durum"
                value={editingUser.active ? 'true' : 'false'}
                onChange={(e) => setEditingUser({ ...editingUser, active: e.target.value === 'true' })}
                options={[
                  { value: 'true', label: 'Aktif' },
                  { value: 'false', label: 'Pasif' },
                ]}
              />
            </div>
            <div style={{
              borderTop: `1px solid ${theme.colors.border}`, paddingTop: theme.spacing.md,
            }}>
              <p style={{
                margin: `0 0 ${theme.spacing.sm}`, fontSize: theme.typography.small,
                fontWeight: 500, color: theme.colors.textSecondary,
              }}>
                🔑 Yeni Şifre Belirleme (opsiyonel)
              </p>
              <Input
                label="Yeni Şifre"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Boş bırakılırsa şifre değişmez"
              />
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        isOpen={confirmAction.show}
        title={confirmAction.title}
        message={confirmAction.message}
        onConfirm={() => { confirmAction.onConfirm(); setConfirmAction(prev => ({ ...prev, show: false })); }}
        onCancel={() => setConfirmAction(prev => ({ ...prev, show: false }))}
      />
    </div>
  );
}

export default UsersPage;
