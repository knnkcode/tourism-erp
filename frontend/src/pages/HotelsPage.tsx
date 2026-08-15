import React, { useState, useEffect } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import api from '../services/api';
import { theme } from '../theme';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Table, { Column } from '../components/ui/Table';
import Card from '../components/ui/Card';
import StatusBadge from '../components/ui/StatusBadge';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { toast } from 'sonner';
import { formatNumberInput } from '../utils/format';
import { useAuth } from '../context/AuthContext';

function formatDateTR(dateStr: string): string {
  if (!dateStr) return '-';
  if (dateStr.includes('.')) return dateStr;
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}.${date.getFullYear()}`;
}

function formatTRY(value: number): string {
  if (!value && value !== 0) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function HotelsPage() {
  const { hasRole } = useAuth();
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingHotel, setEditingHotel] = useState<any>(null);
  const [form, setForm] = useState({
    hotelName: '', customerName: '', checkInDate: '', checkOutDate: '',
    salePrice: '', supplyCost: '', commission: '', status: 'BEKLEMEDE'
  });
  const [confirmAction, setConfirmAction] = useState<{ show: boolean; title: string; message: string; onConfirm: () => void }>({ show: false, title: '', message: '', onConfirm: () => {} });


  const loadData = () => {
    api.get('/hotels')
      .then(res => {
        setReservations(Array.isArray(res.data) ? res.data : res.data?.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, []);

  const handleSubmit = () => {
    if (!form.hotelName || !form.customerName || !form.checkInDate || !form.checkOutDate) {
      toast.warning('Lütfen tüm zorunlu alanları doldurun!');
      return;
    }
    const checkIn = new Date(form.checkInDate);
    const checkOut = new Date(form.checkOutDate);
    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    if (nights < 1) {
      toast.warning('Çıkış tarihi giriş tarihinden sonra olmalıdır!');
      return;
    }
    const netProfit = Number(form.salePrice.replace(/\D/g, '')) - Number(form.supplyCost.replace(/\D/g, '')) - Number(form.commission.replace(/\D/g, ''));
    
    const method = editingHotel ? 'put' : 'post';
    const url = editingHotel ? `/hotels/${editingHotel.id}` : '/hotels';
    
    api[method](url, {
      ...form,
      nights: nights,
      netProfit: netProfit,
      salePrice: Number(form.salePrice.replace(/\D/g, '')) || 0,
      supplyCost: Number(form.supplyCost.replace(/\D/g, '')) || 0,
      commission: Number(form.commission.replace(/\D/g, '')) || 0,
    }).then(() => {
      setShowForm(false);
      setEditingHotel(null);
      setForm({ hotelName: '', customerName: '', checkInDate: '', checkOutDate: '', salePrice: '', supplyCost: '', commission: '', status: 'BEKLEMEDE' });
      loadData();
    });
  };

  const handleEdit = (hotel: any) => {
    setEditingHotel(hotel);
    setForm({
      hotelName: hotel.hotelName,
      customerName: hotel.customerName,
      checkInDate: hotel.checkInDate ? hotel.checkInDate.split('T')[0] : '',
      checkOutDate: hotel.checkOutDate ? hotel.checkOutDate.split('T')[0] : '',
      salePrice: formatTRY(hotel.salePrice || 0),
      supplyCost: formatTRY(hotel.supplyCost || 0),
      commission: formatTRY(hotel.commission || 0),
      status: hotel.status
    });
    setShowForm(true);
  };

  const handleDelete = (id: number) => {
    setConfirmAction({
      show: true,
      title: 'Silme Onayı',
      message: 'Bu rezervasyonu silmek istediğinizden emin misiniz?',
      onConfirm: () => {
        setConfirmAction(c => ({ ...c, show: false }));
        api.delete(`/hotels/${id}`).then(() => loadData());
      }
    });
  };

  const columns: Column<any>[] = [
    {
      key: 'index', title: '#', width: '60px',
      render: (_, idx: number) => (
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: '32px', height: '32px', borderRadius: theme.borderRadius.sm,
          background: theme.colors.surface, fontSize: theme.typography.xs, fontWeight: 600, color: theme.colors.textLight
        }}>{idx + 1}</span>
      )
    },
    {
      key: 'hotel', title: 'Otel / Müşteri',
      render: (h: any) => (
        <div>
          <div style={{ fontWeight: 600, color: theme.colors.textPrimary }}>{h.hotelName}</div>
          <div style={{ fontSize: theme.typography.xs, color: theme.colors.textLight, marginTop: '2px' }}>{h.customerName}</div>
        </div>
      )
    },
    {
      key: 'dates', title: 'Tarih',
      render: (h: any) => (
        <span style={{ fontSize: theme.typography.small, color: theme.colors.textSecondary }}>
          {formatDateTR(h.checkInDate)} - {formatDateTR(h.checkOutDate)}
        </span>
      )
    },
    {
      key: 'nights', title: 'Gece', width: '60px',
      render: (h: any) => <span style={{ fontWeight: 600 }}>{h.nights || '-'}</span>
    },
    {
      key: 'revenue', title: 'Satış',
      render: (h: any) => <span style={{ fontWeight: 600, color: theme.colors.success }}>₺{formatTRY(Number(h.salePrice || 0))}</span>
    },
    {
      key: 'cost', title: 'Maliyet',
      render: (h: any) => <span style={{ fontWeight: 600, color: theme.colors.danger }}>₺{formatTRY(Number(h.supplyCost || 0) + Number(h.commission || 0))}</span>
    },
    {
      key: 'profit', title: 'Kar',
      render: (h: any) => {
        const profit = Number(h.netProfit || 0);
        return <span style={{ fontWeight: 700, color: profit >= 0 ? theme.colors.success : theme.colors.danger }}>₺{formatTRY(profit)}</span>;
      }
    },
    {
      key: 'status', title: 'Durum',
      render: (h: any) => (
        <StatusBadge
          status={h.status === 'TEYITLI' ? 'success' : h.status === 'BEKLEMEDE' ? 'warning' : 'danger'}
          text={h.status}
          size="sm"
        />
      )
    },
    {
      key: 'actions', title: 'İşlemler', width: '140px',
      render: (h: any) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          {hasRole('SUPER_ADMIN') && (
            <>
          <button
            onClick={() => handleEdit(h)}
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
          <button
            onClick={() => handleDelete(h.id)}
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
          </>
          )}
        </div>
      )
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.lg, animation: 'fadeIn 0.3s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: theme.typography.h2, fontWeight: 700, color: theme.colors.textPrimary }}>
            🏨 Otel Rezervasyonu
          </h1>
          <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.small, color: theme.colors.textLight }}>
            Otel rezervasyonlarını yönetin
          </p>
        </div>
        <Button variant="primary" onClick={() => { setEditingHotel(null); setShowForm(true); }}>
          ➕ Yeni Rezervasyon
        </Button>
      </div>

      <Card padding="sm" noPadding>
        <Table columns={columns} data={reservations} loading={loading} emptyText="Rezervasyon bulunmuyor" />
      </Card>

      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingHotel(null); }}
        title={editingHotel ? 'Rezervasyon Düzenle' : 'Yeni Rezervasyon'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => { setShowForm(false); setEditingHotel(null); }}>İptal</Button>
            <Button variant="primary" onClick={handleSubmit}>{editingHotel ? 'Güncelle' : 'Kaydet'}</Button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
          <Input
            label="Otel Adı *"
            value={form.hotelName}
            onChange={(e) => setForm({...form, hotelName: e.target.value.toUpperCase()})}
          />
          <Input
            label="Müşteri Adı *"
            value={form.customerName}
            onChange={(e) => setForm({...form, customerName: e.target.value.toUpperCase()})}
          />
          <Input
            label="Giriş Tarihi *"
            type="date"
            value={form.checkInDate}
            onChange={(e) => setForm({...form, checkInDate: e.target.value})}
          />
          <Input
            label="Çıkış Tarihi *"
            type="date"
            value={form.checkOutDate}
            onChange={(e) => setForm({...form, checkOutDate: e.target.value})}
          />
          <Input
            label="Satış Fiyatı"
            value={form.salePrice}
            onChange={(e) => setForm({...form, salePrice: formatNumberInput(e.target.value)})}
          />
          <Input
            label="Maliyet"
            value={form.supplyCost}
            onChange={(e) => setForm({...form, supplyCost: formatNumberInput(e.target.value)})}
          />
          <Input
            label="Komisyon"
            value={form.commission}
            onChange={(e) => setForm({...form, commission: formatNumberInput(e.target.value)})}
          />
        </div>
      </Modal>

      <ConfirmModal
        isOpen={confirmAction.show}
        title={confirmAction.title}
        message={confirmAction.message}
        onConfirm={confirmAction.onConfirm}
        onCancel={() => setConfirmAction(c => ({ ...c, show: false }))}
      />
    </div>
  );
}

export default HotelsPage;
