import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { theme } from '../theme';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Modal from '../components/ui/Modal';
import Card from '../components/ui/Card';
import Table, { Column } from '../components/ui/Table';

interface LogEntry {
  id: number;
  userId: number;
  userName: string;
  userRole: string;
  action: 'create' | 'update' | 'delete' | 'login';
  resource: string;
  resourceId?: number;
  description: string;
  details?: Record<string, any>;
  timestamp: string;
}

const actionLabels: Record<string, string> = {
  create: 'Ekleme',
  update: 'Güncelleme',
  delete: 'Silme',
  login: 'Giriş',
};

const actionColors: Record<string, string> = {
  create: '#059669',
  update: '#3b82f6',
  delete: '#ef4444',
  login: '#8b5cf6',
};

const actionBgColors: Record<string, string> = {
  create: '#05966915',
  update: '#3b82f615',
  delete: '#ef444415',
  login: '#8b5cf615',
};

const resourceLabels: Record<string, string> = {
  vehicle: 'Araç',
  driver: 'Şoför',
  rental: 'Kiralama',
  tour: 'Tur',
  hotel: 'Otel',
  internationalTour: 'Yurtdışı Tur',
  tourProgram: 'Tur Programı',
  guest: 'Müşteri',
  maintenanceLog: 'Bakım/Arıza',
  user: 'Kullanıcı',
};

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const date = d.toLocaleDateString('tr-TR');
  const time = d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  return `${date} ${time}`;
}

const fieldLabels: Record<string, string> = {
  completed: 'Tamamlandı',
  completedAt: 'Tamamlanma Tarihi',
  createdAt: 'Oluşturulma Tarihi',
  status: 'Durum',
  statusNote: 'Durum Notu',
  vehicleType: 'Araç Tipi',
  vehiclePlate: 'Plaka',
  plate: 'Plaka',
  brand: 'Marka',
  model: 'Model',
  segment: 'Segment',
  fuelType: 'Yakıt Tipi',
  year: 'Yıl',
  driverId: 'Şoför ID',
  driverName: 'Şoför Adı',
  name: 'Ad',
  phone: 'Telefon',
  photo: 'Fotoğraf',
  licenseNo: 'Ehliyet No',
  salaryType: 'Maaş Tipi',
  monthlySalary: 'Aylık Maaş',
  dailyWage: 'Günlük Yevmiye',
  bonus: 'Prim',
  ownerName: 'Araç Sahibi',
  isOzmal: 'Özmal',
  km: 'KM',
  insuranceStartDate: 'Sigorta Başlangıç',
  vin: 'Şasi No',
  insuranceCost: 'Sigorta Maliyeti',
  cascoCost: 'Kasko Maliyeti',
  mtvCost: 'MTV',
  maintenanceCost: 'Bakım Maliyeti',
  fuelCost: 'Yakıt Maliyeti',
  tireCost: 'Lastik Maliyeti',
  extraMaintenance: 'Ek Bakım',
  extraMaintenanceDesc: 'Ek Bakım Açıklaması',
  otherCost: 'Diğer Maliyet',
  otherCostDesc: 'Diğer Açıklama',
  referenceNo: 'Referans No',
  customerName: 'Müşteri Adı',
  idNumber: 'TC Kimlik',
  email: 'E-posta',
  startDate: 'Başlangıç Tarihi',
  endDate: 'Bitiş Tarihi',
  rentalDays: 'Kiralama Günü',
  dailyPrice: 'Günlük Fiyat',
  salePrice: 'Satış Fiyatı',
  supplyCost: 'Tedarik Maliyeti',
  commission: 'Komisyon',
  commissionRate: 'Komisyon Oranı',
  commissionFixed: 'Sabit Komisyon',
  totalPrice: 'Toplam Fiyat',
  totalCost: 'Toplam Maliyet',
  netProfit: 'Net Kar',
  notes: 'Notlar',
  tourName: 'Tur Adı',
  hotelName: 'Otel Adı',
  checkInDate: 'Giriş Tarihi',
  checkOutDate: 'Çıkış Tarihi',
  nights: 'Gece Sayısı',
  description: 'Açıklama',
  vehicleId: 'Araç ID',
  estimatedReturnDate: 'Tahmini Dönüş',
  cost: 'Maliyet',
  username: 'Kullanıcı Adı',
  active: 'Aktif',
  role: 'Rol',
  password: 'Şifre',
  type: 'Tip',
  defaultSalePrice: 'Varsayılan Satış',
  defaultCost: 'Varsayılan Maliyet',
  tourProgramId: 'Tur Programı ID',
  guestId: 'Müşteri ID',
  tripName: 'Tur İsmi',
  tripType: 'Tur Tipi',
  tripDays: 'Tur Günü',
  driverCost: 'Şoför Maliyeti',
  vehicleCost: 'Araç Maliyeti',
  country: 'Ülke',
  passportNo: 'Pasaport No',
};

function formatFieldName(key: string): string {
  return fieldLabels[key] || key;
}

function formatValue(val: any): string {
  if (val === null || val === undefined) return '—';
  if (typeof val === 'boolean') return val ? 'Evet' : 'Hayır';
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(val)) {
    return new Date(val).toLocaleString('tr-TR');
  }
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
    return new Date(val + 'T00:00:00').toLocaleDateString('tr-TR');
  }
  return String(val);
}

function DetailModal({ log, onClose }: { log: LogEntry | null; onClose: () => void }) {
  if (!log || !log.details) return null;
  const { details } = log;

  const renderChanges = () => {
    if (!details.changes) return null;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.sm }}>
        <h4 style={{ margin: 0, fontSize: theme.typography.h4, fontWeight: 600, color: theme.colors.textPrimary }}>
          Değişiklikler
        </h4>
        <table style={{
          width: '100%', borderCollapse: 'collapse',
          fontSize: theme.typography.small, fontFamily: theme.typography.fontFamily,
        }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: '6px 10px', borderBottom: `1px solid ${theme.colors.border}`, color: theme.colors.textSecondary, fontWeight: 600 }}>Alan</th>
              <th style={{ textAlign: 'left', padding: '6px 10px', borderBottom: `1px solid ${theme.colors.border}`, color: theme.colors.textSecondary, fontWeight: 600 }}>Eski Değer</th>
              <th style={{ textAlign: 'left', padding: '6px 10px', borderBottom: `1px solid ${theme.colors.border}`, color: theme.colors.textSecondary, fontWeight: 600 }}>Yeni Değer</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(details.changes).map(([field, change]: [string, any]) => (
              <tr key={field}>
                <td style={{ padding: '6px 10px', borderBottom: `1px solid ${theme.colors.borderLight}`, fontWeight: 500, color: theme.colors.textPrimary }}>{formatFieldName(field)}</td>
                <td style={{ padding: '6px 10px', borderBottom: `1px solid ${theme.colors.borderLight}`, color: theme.colors.textLight }}>{formatValue(change.from)}</td>
                <td style={{ padding: '6px 10px', borderBottom: `1px solid ${theme.colors.borderLight}`, color: theme.colors.textPrimary, fontWeight: 500 }}>{formatValue(change.to)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderCreated = () => {
    if (!details.created) return null;
    return (
      <div>
        <h4 style={{ margin: `0 0 ${theme.spacing.sm}`, fontSize: theme.typography.h4, fontWeight: 600, color: theme.colors.textPrimary }}>
          Oluşturulan Kayıt
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {Object.entries(details.created).map(([key, val]: [string, any]) => (
            <div key={key} style={{ display: 'flex', gap: theme.spacing.sm, fontSize: theme.typography.small }}>
              <span style={{ fontWeight: 500, color: theme.colors.textSecondary, minWidth: '100px' }}>{formatFieldName(key)}</span>
              <span style={{ color: theme.colors.textPrimary }}>{formatValue(val)}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderDeleted = () => {
    if (!details.deleted) return null;
    return (
      <div>
        <h4 style={{ margin: `0 0 ${theme.spacing.sm}`, fontSize: theme.typography.h4, fontWeight: 600, color: theme.colors.textPrimary }}>
          Silinen Kayıt
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {Object.entries(details.deleted).map(([key, val]: [string, any]) => (
            <div key={key} style={{ display: 'flex', gap: theme.spacing.sm, fontSize: theme.typography.small }}>
              <span style={{ fontWeight: 500, color: theme.colors.textSecondary, minWidth: '100px' }}>{formatFieldName(key)}</span>
              <span style={{ color: theme.colors.textPrimary }}>{formatValue(val)}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <Modal isOpen={!!log} onClose={onClose} title={`İşlem Detayı #${log.id}`} size="lg">
      <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
        <div style={{
          padding: theme.spacing.md, backgroundColor: theme.colors.surface,
          borderRadius: theme.borderRadius.md, display: 'flex', flexDirection: 'column', gap: '6px',
        }}>
          <div style={{ display: 'flex', gap: theme.spacing.sm, fontSize: theme.typography.small }}>
            <span style={{ fontWeight: 500, color: theme.colors.textSecondary, minWidth: '100px' }}>Tarih</span>
            <span style={{ color: theme.colors.textPrimary }}>{formatDateTime(log.timestamp)}</span>
          </div>
          <div style={{ display: 'flex', gap: theme.spacing.sm, fontSize: theme.typography.small }}>
            <span style={{ fontWeight: 500, color: theme.colors.textSecondary, minWidth: '100px' }}>Kullanıcı</span>
            <span style={{ color: theme.colors.textPrimary }}>{log.userName} ({log.userRole})</span>
          </div>
          <div style={{ display: 'flex', gap: theme.spacing.sm, fontSize: theme.typography.small }}>
            <span style={{ fontWeight: 500, color: theme.colors.textSecondary, minWidth: '100px' }}>İşlem</span>
            <span style={{ color: actionColors[log.action], fontWeight: 600 }}>{actionLabels[log.action]}</span>
          </div>
          <div style={{ display: 'flex', gap: theme.spacing.sm, fontSize: theme.typography.small }}>
            <span style={{ fontWeight: 500, color: theme.colors.textSecondary, minWidth: '100px' }}>Modül</span>
            <span style={{ color: theme.colors.textPrimary }}>{resourceLabels[log.resource] || log.resource}</span>
          </div>
          <div style={{ display: 'flex', gap: theme.spacing.sm, fontSize: theme.typography.small }}>
            <span style={{ fontWeight: 500, color: theme.colors.textSecondary, minWidth: '100px' }}>Açıklama</span>
            <span style={{ color: theme.colors.textPrimary }}>{log.description}</span>
          </div>
        </div>
        {renderChanges()}
        {renderCreated()}
        {renderDeleted()}
      </div>
    </Modal>
  );
}

function ActivityLogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const today = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [selectedAction, setSelectedAction] = useState('');
  const [selectedResource, setSelectedResource] = useState('');
  const [detailLog, setDetailLog] = useState<LogEntry | null>(null);

  const loadLogs = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    if (selectedAction) params.append('action', selectedAction);
    if (selectedResource) params.append('resource', selectedResource);

    api.get(`/activity-logs?${params.toString()}`)
      .then(res => {
        setLogs(res.data?.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => { loadLogs(); }, []);

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    loadLogs();
  };

  const handleClear = () => {
    const t = new Date().toISOString().split('T')[0];
    setStartDate(t);
    setEndDate(t);
    setSelectedAction('');
    setSelectedResource('');
    setTimeout(() => loadLogs(), 0);
  };

  const columns: Column<LogEntry>[] = [
    {
      key: 'timestamp', title: 'Tarih / Saat', width: '160px',
      render: (log: LogEntry) => (
        <span style={{ fontSize: theme.typography.small, color: theme.colors.textSecondary, whiteSpace: 'nowrap' }}>
          {formatDateTime(log.timestamp)}
        </span>
      ),
    },
    {
      key: 'userName', title: 'Kullanıcı', width: '160px',
      render: (log: LogEntry) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: theme.borderRadius.sm,
            background: `${theme.colors.primary}15`, display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontWeight: 700, fontSize: '14px', color: theme.colors.primary,
          }}>
            {log.userName?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <div style={{ fontWeight: 500, fontSize: theme.typography.small, color: theme.colors.textPrimary }}>
              {log.userName}
            </div>
            <div style={{ fontSize: theme.typography.xs, color: theme.colors.textLight }}>
              {log.userRole === 'SUPER_ADMIN' ? 'Süper Yönetici' : log.userRole === 'OPERATOR' ? 'Operatör' : 'Şoför'}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'action', title: 'İşlem', width: '110px',
      render: (log: LogEntry) => (
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: '4px',
          padding: '3px 10px', borderRadius: theme.borderRadius.full,
          fontSize: theme.typography.xs, fontWeight: 600,
          color: actionColors[log.action],
          backgroundColor: actionBgColors[log.action],
        }}>
          {actionLabels[log.action]}
        </span>
      ),
    },
    {
      key: 'resource', title: 'Modül', width: '130px',
      render: (log: LogEntry) => (
        <span style={{
          padding: '3px 10px', borderRadius: theme.borderRadius.full,
          fontSize: theme.typography.xs, fontWeight: 500,
          color: theme.colors.textSecondary,
          backgroundColor: theme.colors.surface,
        }}>
          {resourceLabels[log.resource] || log.resource}
        </span>
      ),
    },
    {
      key: 'description', title: 'Açıklama',
      render: (log: LogEntry) => (
        <span style={{ fontSize: theme.typography.small, color: theme.colors.textPrimary }}>
          {log.description}
        </span>
      ),
    },
    {
      key: 'actions', title: '', width: '50px',
      render: (log: LogEntry) => (
        log.details ? (
          <Button variant="ghost" size="sm" onClick={() => setDetailLog(log)}>🔍</Button>
        ) : null
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.lg, animation: 'fadeIn 0.3s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: theme.typography.h2, fontWeight: 700, color: theme.colors.textPrimary }}>
            📋 Aktivite Logları
          </h1>
          <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.small, color: theme.colors.textLight }}>
            Sistemde yapılan tüm işlemleri görüntüleyin
          </p>
        </div>
      </div>

      <Card padding="md">
        <form onSubmit={handleFilter} style={{ display: 'flex', gap: theme.spacing.md, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ minWidth: '180px', flex: 1 }}>
            <Input
              label="Başlangıç Tarihi"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div style={{ minWidth: '180px', flex: 1 }}>
            <Input
              label="Bitiş Tarihi"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <div style={{ minWidth: '150px', flex: 1 }}>
            <Select
              label="İşlem"
              value={selectedAction}
              onChange={(e) => setSelectedAction(e.target.value)}
              options={[
                { value: '', label: 'Tümü' },
                { value: 'create', label: 'Ekleme' },
                { value: 'update', label: 'Güncelleme' },
                { value: 'delete', label: 'Silme' },
              ]}
            />
          </div>
          <div style={{ minWidth: '150px', flex: 1 }}>
            <Select
              label="Modül"
              value={selectedResource}
              onChange={(e) => setSelectedResource(e.target.value)}
              options={[
                { value: '', label: 'Tümü' },
                { value: 'vehicle', label: 'Araç' },
                { value: 'driver', label: 'Şoför' },
                { value: 'rental', label: 'Kiralama' },
                { value: 'tour', label: 'Tur' },
                { value: 'hotel', label: 'Otel' },
                { value: 'internationalTour', label: 'Yurtdışı Tur' },
                { value: 'tourProgram', label: 'Tur Programı' },
                { value: 'guest', label: 'Müşteri' },
                { value: 'maintenanceLog', label: 'Bakım/Arıza' },
                { value: 'user', label: 'Kullanıcı' },
              ]}
            />
          </div>
          <div style={{ display: 'flex', gap: theme.spacing.sm, paddingBottom: '1px' }}>
            <Button variant="primary" type="submit">🔍 Filtrele</Button>
            <Button variant="ghost" type="button" onClick={handleClear}>Temizle</Button>
          </div>
        </form>
      </Card>

      <Card padding="sm" noPadding>
        <Table
          columns={columns}
          data={logs}
          loading={loading}
          emptyText="Henüz aktivite kaydı bulunmuyor"
        />
      </Card>

      <DetailModal log={detailLog} onClose={() => setDetailLog(null)} />
    </div>
  );
}

export default ActivityLogsPage;
