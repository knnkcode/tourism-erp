import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { theme } from '../theme';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { toast } from 'sonner';

interface PermissionData {
  [key: string]: string[];
}

const allRoles = ['SUPER_ADMIN', 'OPERATOR', 'DRIVER', 'PUBLIC'] as const;

const roleLabels: Record<string, string> = {
  SUPER_ADMIN: 'Süper Yönetici',
  OPERATOR: 'Operatör',
  DRIVER: 'Şoför',
  PUBLIC: 'Herkes (Public)',
};

const resourceLabels: Record<string, string> = {
  auth: 'Giriş / Kimlik',
  users: 'Kullanıcı Yönetimi',
  vehicles: 'Araç Yönetimi',
  drivers: 'Şoför Yönetimi',
  rentals: 'Kiralama Yönetimi',
  tours: 'Tur Yönetimi',
  hotels: 'Otel Rezervasyon',
  internationalTours: 'Yurtdışı Tur',
  tourPrograms: 'Tur Programları',
  guests: 'Müşteri Rehberi',
  maintenanceLogs: 'Bakım / Arıza Kayıtları',
};

const actionLabels: Record<string, string> = {
  login: 'Giriş',
  profile: 'Profil Görüntüleme',
  changePassword: 'Şifre Değiştirme',
  list: 'Listeleme',
  read: 'Detay Görüntüleme',
  create: 'Ekleme',
  update: 'Düzenleme',
  delete: 'Silme',
  statistics: 'İstatistik Görme',
  calculateCost: 'Maliyet Hesaplama',
  calculateProfit: 'Kar Hesaplama',
};

function groupPermissions(data: PermissionData): [string, Record<string, string[]>][] {
  const groups: Record<string, Record<string, string[]>> = {};
  for (const [key, roles] of Object.entries(data)) {
    const dotIndex = key.indexOf('.');
    const resource = dotIndex >= 0 ? key.slice(0, dotIndex) : key;
    const action = dotIndex >= 0 ? key.slice(dotIndex + 1) : key;
    if (!groups[resource]) groups[resource] = {};
    groups[resource][action] = roles;
  }
  return Object.entries(groups);
}

function PermissionsPage() {
  const [permissions, setPermissions] = useState<PermissionData>({});
  const [originalPermissions, setOriginalPermissions] = useState<PermissionData>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/permissions')
      .then(res => {
        const data = res.data?.data || {};
        setPermissions(data);
        setOriginalPermissions(JSON.parse(JSON.stringify(data)));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const hasChanges = JSON.stringify(permissions) !== JSON.stringify(originalPermissions);

  const toggleRole = (key: string, role: string) => {
    setPermissions(prev => {
      const current = [...(prev[key] || [])];
      if (current.includes(role)) {
        return { ...prev, [key]: current.filter(r => r !== role) };
      }
      return { ...prev, [key]: [...current, role] };
    });
  };

  const handleSave = () => {
    setSaving(true);
    api.put('/permissions', { permissions })
      .then(res => {
        const data = res.data?.data || {};
        setPermissions(data);
        setOriginalPermissions(JSON.parse(JSON.stringify(data)));
        toast.success('Yetkiler başarıyla güncellendi');
      })
      .catch(err => toast.error(err.response?.data?.message || 'Yetkiler güncellenemedi'))
      .finally(() => setSaving(false));
  };

  const handleReset = () => {
    api.post('/permissions/reset')
      .then(res => {
        const data = res.data?.data || {};
        setPermissions(data);
        setOriginalPermissions(JSON.parse(JSON.stringify(data)));
        toast.success('Yetkiler varsayılana sıfırlandı');
      })
      .catch(err => toast.error(err.response?.data?.message || 'Sıfırlama başarısız'));
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
        <span style={{ color: theme.colors.textLight, fontSize: theme.typography.body }}>Yükleniyor...</span>
      </div>
    );
  }

  const grouped = groupPermissions(permissions);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.lg, animation: 'fadeIn 0.3s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: theme.typography.h2, fontWeight: 700, color: theme.colors.textPrimary }}>
            🔐 Yetki Matrisi
          </h1>
          <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.small, color: theme.colors.textLight }}>
            Rol bazında yetkileri görüntüleyin ve düzenleyin
          </p>
        </div>
        <div style={{ display: 'flex', gap: theme.spacing.sm }}>
          <Button variant="outline" onClick={handleReset}>Varsayılana Sıfırla</Button>
          <Button variant="primary" onClick={handleSave} loading={saving} disabled={!hasChanges || saving}>
            {saving ? 'Kaydediliyor...' : '💾 Değişiklikleri Kaydet'}
          </Button>
        </div>
      </div>

      {grouped.map(([resource, actions]) => (
        <Card key={resource} padding="md" title={resourceLabels[resource] || resource}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%', borderCollapse: 'collapse',
              fontSize: theme.typography.small, fontFamily: theme.typography.fontFamily,
            }}>
              <thead>
                <tr>
                  <th style={{
                    textAlign: 'left', padding: '8px 12px',
                    color: theme.colors.textSecondary, fontWeight: 600,
                    borderBottom: `1px solid ${theme.colors.border}`,
                    fontSize: theme.typography.xs, textTransform: 'uppercase', letterSpacing: '0.05em',
                  }}>
                    İşlem
                  </th>
                  {allRoles.map(role => (
                    <th key={role} style={{
                      textAlign: 'center', padding: '8px 12px',
                      color: theme.colors.textSecondary, fontWeight: 600,
                      borderBottom: `1px solid ${theme.colors.border}`,
                      fontSize: theme.typography.xs, textTransform: 'uppercase', letterSpacing: '0.05em',
                    }}>
                      {roleLabels[role]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.entries(actions).map(([action, roles]) => (
                  <tr key={action}>
                    <td style={{
                      padding: '10px 12px',
                      borderBottom: `1px solid ${theme.colors.borderLight}`,
                      color: theme.colors.textPrimary, fontWeight: 500, whiteSpace: 'nowrap',
                    }}>
                      {actionLabels[action] || action}
                    </td>
                    {allRoles.map(role => {
                      const checked = roles.includes(role);
                      return (
                        <td key={role} style={{
                          textAlign: 'center', padding: '10px 12px',
                          borderBottom: `1px solid ${theme.colors.borderLight}`,
                        }}>
                          <label style={{
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                            width: '22px', height: '22px', cursor: 'pointer', position: 'relative',
                          }}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleRole(`${resource}.${action}`, role)}
                              style={{ opacity: 0, position: 'absolute', width: 0, height: 0 }}
                            />
                            <span style={{
                              width: '18px', height: '18px', borderRadius: theme.borderRadius.sm,
                              border: `2px solid ${checked ? theme.colors.primary : theme.colors.border}`,
                              backgroundColor: checked ? theme.colors.primary : 'transparent',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              transition: `all ${theme.transitions.fast}`,
                            }}>
                              {checked && (
                                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                                  <path d="M2 5L4 7L8 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                              )}
                            </span>
                          </label>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ))}
    </div>
  );
}

export default PermissionsPage;
