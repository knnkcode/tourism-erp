import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { theme } from '../theme';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function formatTRY(value: number): string {
  if (!value && value !== 0) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

const REPORT_TABS = [
  { key: 'gelir', label: 'Gelir' },
  { key: 'rentals', label: 'Kiralama' },
  { key: 'tours', label: 'Günlük Tur' },
  { key: 'vehicles', label: 'Araç' },
  { key: 'drivers', label: 'Şoför' },
  { key: 'hotels', label: 'Otel' },
  { key: 'international', label: 'Yurtdışı Tur' },
  { key: 'guests', label: 'Müşteri' },
];

const TAB_COLUMNS: Record<string, { key: string; label: string; render?: (v: any) => string }[]> = {
  gelir: [
    { key: 'type', label: 'Rapor Türü' },
    { key: 'count', label: 'Adet' },
    { key: 'revenue', label: 'Gelir', render: (v) => `₺${formatTRY(v.revenue)}` },
    { key: 'cost', label: 'Gider', render: (v) => `₺${formatTRY(v.cost)}` },
    { key: 'profit', label: 'Kâr', render: (v) => `₺${formatTRY(v.profit)}` },
  ],
  rentals: [
    { key: 'referenceNo', label: 'Referans' },
    { key: 'customerName', label: 'Müşteri' },
    { key: 'vehiclePlate', label: 'Plaka' },
    { key: 'startDate', label: 'Başlangıç' },
    { key: 'endDate', label: 'Bitiş' },
    { key: 'dailyPrice', label: 'Günlük', render: (v) => `₺${formatTRY(v.dailyPrice)}` },
    { key: 'totalPrice', label: 'Toplam', render: (v) => `₺${formatTRY(v.totalPrice)}` },
    { key: 'status', label: 'Durum' },
  ],
  tours: [
    { key: 'tourName', label: 'Tur Adı' },
    { key: 'customerName', label: 'Müşteri' },
    { key: 'vehiclePlate', label: 'Plaka' },
    { key: 'driverName', label: 'Şoför' },
    { key: 'startDate', label: 'Başlangıç' },
    { key: 'endDate', label: 'Bitiş' },
    { key: 'salePrice', label: 'Satış', render: (v) => `₺${formatTRY(v.salePrice)}` },
    { key: 'cost', label: 'Maliyet', render: (v) => `₺${formatTRY(v.cost)}` },
    { key: 'profit', label: 'Kâr', render: (v) => `₺${formatTRY(v.profit)}` },
    { key: 'status', label: 'Durum' },
  ],
  vehicles: [
    { key: 'plate', label: 'Plaka' },
    { key: 'brand', label: 'Marka' },
    { key: 'model', label: 'Model' },
    { key: 'year', label: 'Yıl' },
    { key: 'fuelType', label: 'Yakıt' },
    { key: 'segment', label: 'Segment' },
    { key: 'km', label: 'Km' },
    { key: 'status', label: 'Durum' },
    { key: 'isOzmal', label: 'Özmal', render: (v) => v.isOzmal === 'yes' ? 'Evet' : 'Hayır' },
  ],
  drivers: [
    { key: 'name', label: 'Ad' },
    { key: 'phone', label: 'Telefon' },
    { key: 'licenseNo', label: 'Ehliyet' },
    { key: 'salaryType', label: 'Maaş Tipi' },
    { key: 'monthlySalary', label: 'Aylık Maaş', render: (v) => `₺${formatTRY(v.monthlySalary)}` },
    { key: 'dailyWage', label: 'Günlük', render: (v) => `₺${formatTRY(v.dailyWage)}` },
    { key: 'status', label: 'Durum' },
  ],
  hotels: [
    { key: 'referenceNo', label: 'Referans' },
    { key: 'hotelName', label: 'Otel' },
    { key: 'customerName', label: 'Müşteri' },
    { key: 'checkInDate', label: 'Giriş' },
    { key: 'checkOutDate', label: 'Çıkış' },
    { key: 'nights', label: 'Gece' },
    { key: 'salePrice', label: 'Satış', render: (v) => `₺${formatTRY(v.salePrice)}` },
    { key: 'netProfit', label: 'Kâr', render: (v) => `₺${formatTRY(v.netProfit)}` },
    { key: 'status', label: 'Durum' },
  ],
  international: [
    { key: 'referenceNo', label: 'Referans' },
    { key: 'tourName', label: 'Tur Adı' },
    { key: 'customerName', label: 'Müşteri' },
    { key: 'startDate', label: 'Başlangıç' },
    { key: 'endDate', label: 'Bitiş' },
    { key: 'salePrice', label: 'Satış', render: (v) => `₺${formatTRY(v.salePrice)}` },
    { key: 'netProfit', label: 'Kâr', render: (v) => `₺${formatTRY(v.netProfit)}` },
    { key: 'status', label: 'Durum' },
  ],
  guests: [
    { key: 'name', label: 'Ad' },
    { key: 'phone', label: 'Telefon' },
    { key: 'email', label: 'E-posta' },
    { key: 'idType', label: 'Kimlik Türü' },
    { key: 'passportNo', label: 'TC/No' },
    { key: 'country', label: 'Ülke' },
    { key: 'source', label: 'Kaynak' },
    { key: 'createdAt', label: 'Oluşma' },
  ],
};

function exportToExcel(data: any[], columns: { key: string; label: string; render?: (v: any) => string }[], filename: string) {
  const rows = data.map(row => {
    const obj: Record<string, any> = {};
    columns.forEach(col => {
      obj[col.label] = col.render ? col.render(row) : row[col.key] ?? '';
    });
    return obj;
  });
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Rapor');
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

function exportToPDF(data: any[], columns: { key: string; label: string; render?: (v: any) => string }[], filename: string) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
  doc.setFontSize(16);
  doc.text(filename, 14, 15);
  const head = [columns.map(c => c.label)];
  const body = data.map(row => columns.map(c => c.render ? c.render(row) : row[c.key] ?? ''));
  autoTable(doc, { head, body, startY: 22, theme: 'grid', styles: { fontSize: 7 }, headStyles: { fillColor: [30, 41, 59] } });
  doc.save(`${filename}.pdf`);
}

function ReportsPage() {
  const [activeTab, setActiveTab] = useState('gelir');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [data, setData] = useState<any[] | null>(null);
  const [revenueData, setRevenueData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const loadData = () => {
    setLoading(true);
    const params: any = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;

    if (activeTab === 'gelir') {
      api.get('/reports/revenue', { params }).then(res => {
        setRevenueData(res.data?.data || res.data);
        setData(null);
        setLoading(false);
      }).catch(() => setLoading(false));
    } else {
      const endpoint = `/reports/${activeTab}`;
      api.get(endpoint, { params }).then(res => {
        const raw = res.data?.data || res.data || [];
        setData(Array.isArray(raw) ? raw : []);
        setRevenueData(null);
        setLoading(false);
      }).catch(() => setLoading(false));
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const columns = TAB_COLUMNS[activeTab] || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.lg, padding: theme.spacing.xl, maxWidth: '1600px', margin: '0 auto' }}>
      {/* Header */}
      <Card padding="lg">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: theme.spacing.md }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 700, color: theme.colors.textPrimary }}>Raporlar</h1>
            <p style={{ margin: `${theme.spacing.xs} 0 0`, color: theme.colors.textLight, fontSize: theme.typography.small }}>Tarih aralığı seçerek rapor oluşturun</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.md }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm }}>
              <label style={{ fontSize: theme.typography.small, color: theme.colors.textSecondary, fontWeight: 500 }}>Başlangıç</label>
              <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
                style={{ padding: `${theme.spacing.sm} ${theme.spacing.md}`, border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md, fontSize: theme.typography.small, fontFamily: theme.typography.fontFamily, color: theme.colors.textPrimary, background: theme.colors.cardBackground, outline: 'none' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm }}>
              <label style={{ fontSize: theme.typography.small, color: theme.colors.textSecondary, fontWeight: 500 }}>Bitiş</label>
              <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)}
                style={{ padding: `${theme.spacing.sm} ${theme.spacing.md}`, border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md, fontSize: theme.typography.small, fontFamily: theme.typography.fontFamily, color: theme.colors.textPrimary, background: theme.colors.cardBackground, outline: 'none' }} />
            </div>
            <Button variant="primary" onClick={loadData}>Rapor Al</Button>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: theme.spacing.xs, flexWrap: 'wrap' }}>
        {REPORT_TABS.map(tab => (
          <button key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: `${theme.spacing.sm} ${theme.spacing.md}`,
              borderRadius: theme.borderRadius.md,
              border: activeTab === tab.key ? 'none' : `1px solid ${theme.colors.border}`,
              background: activeTab === tab.key ? theme.colors.primary : theme.colors.cardBackground,
              color: activeTab === tab.key ? theme.colors.white : theme.colors.textPrimary,
              fontSize: theme.typography.small,
              fontWeight: activeTab === tab.key ? 600 : 400,
              cursor: 'pointer',
              fontFamily: theme.typography.fontFamily,
              transition: `all ${theme.transitions.fast}`,
            }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <Card padding="lg"
        extra={
          data && data.length > 0 ? (
            <div style={{ display: 'flex', gap: theme.spacing.sm }}>
              <Button size="sm" variant="outline" onClick={() => exportToExcel(data, columns, `${REPORT_TABS.find(t => t.key === activeTab)?.label || 'Rapor'}_${startDate || 'tum'}_${endDate || 'tum'}`)}>
                Excel'e Aktar
              </Button>
              <Button size="sm" variant="outline" onClick={() => exportToPDF(data, columns, `${REPORT_TABS.find(t => t.key === activeTab)?.label || 'Rapor'}_${startDate || 'tum'}_${endDate || 'tum'}`)}>
                PDF'e Aktar
              </Button>
            </div>
          ) : undefined
        }>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: theme.spacing.xxl }}>
            <div style={{ width: '32px', height: '32px', border: `3px solid ${theme.colors.border}`, borderTopColor: theme.colors.primary, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          </div>
        ) : activeTab === 'gelir' && revenueData ? (
          <div>
            {/* Summary row for revenue */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: theme.spacing.md, marginBottom: theme.spacing.lg }}>
              <div style={{ padding: theme.spacing.md, background: theme.colors.surface, borderRadius: theme.borderRadius.md, textAlign: 'center' }}>
                <p style={{ margin: '0 0 4px', fontSize: theme.typography.xs, color: theme.colors.textLight }}>Toplam Gelir</p>
                <p style={{ margin: 0, fontSize: '22px', fontWeight: 700, color: theme.colors.success }}>₺{formatTRY(revenueData.summary?.totalRevenue || 0)}</p>
              </div>
              <div style={{ padding: theme.spacing.md, background: theme.colors.surface, borderRadius: theme.borderRadius.md, textAlign: 'center' }}>
                <p style={{ margin: '0 0 4px', fontSize: theme.typography.xs, color: theme.colors.textLight }}>Toplam Gider</p>
                <p style={{ margin: 0, fontSize: '22px', fontWeight: 700, color: theme.colors.danger }}>₺{formatTRY(revenueData.summary?.totalCost || 0)}</p>
              </div>
              <div style={{ padding: theme.spacing.md, background: theme.colors.surface, borderRadius: theme.borderRadius.md, textAlign: 'center' }}>
                <p style={{ margin: '0 0 4px', fontSize: theme.typography.xs, color: theme.colors.textLight }}>Net Kâr</p>
                <p style={{ margin: 0, fontSize: '22px', fontWeight: 700, color: (revenueData.summary?.netProfit || 0) >= 0 ? theme.colors.success : theme.colors.danger }}>₺{formatTRY(revenueData.summary?.netProfit || 0)}</p>
              </div>
            </div>

            {/* Breakdown table */}
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: theme.colors.surface, borderBottom: `2px solid ${theme.colors.border}` }}>
                  <th style={{ padding: theme.spacing.sm, textAlign: 'left', fontSize: theme.typography.small, fontWeight: 600, color: theme.colors.textSecondary }}>Rapor Türü</th>
                  <th style={{ padding: theme.spacing.sm, textAlign: 'right', fontSize: theme.typography.small, fontWeight: 600, color: theme.colors.textSecondary }}>Adet</th>
                  <th style={{ padding: theme.spacing.sm, textAlign: 'right', fontSize: theme.typography.small, fontWeight: 600, color: theme.colors.textSecondary }}>Gelir</th>
                  <th style={{ padding: theme.spacing.sm, textAlign: 'right', fontSize: theme.typography.small, fontWeight: 600, color: theme.colors.textSecondary }}>Gider</th>
                  <th style={{ padding: theme.spacing.sm, textAlign: 'right', fontSize: theme.typography.small, fontWeight: 600, color: theme.colors.textSecondary }}>Kâr</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(revenueData.breakdown || {}).map(([key, val]: [string, any]) => (
                  <tr key={key} style={{ borderBottom: `1px solid ${theme.colors.borderLight}` }}>
                    <td style={{ padding: theme.spacing.sm, fontSize: theme.typography.body, color: theme.colors.textPrimary }}>
                      {key === 'rentals' ? 'Kiralama' : key === 'tours' ? 'Günlük Tur' : key === 'hotels' ? 'Otel' : key === 'internationalTours' ? 'Yurtdışı Tur' : key}
                    </td>
                    <td style={{ padding: theme.spacing.sm, textAlign: 'right', fontSize: theme.typography.body, color: theme.colors.textPrimary }}>{val.count}</td>
                    <td style={{ padding: theme.spacing.sm, textAlign: 'right', fontSize: theme.typography.body, color: theme.colors.success }}>₺{formatTRY(val.revenue)}</td>
                    <td style={{ padding: theme.spacing.sm, textAlign: 'right', fontSize: theme.typography.body, color: theme.colors.danger }}>₺{formatTRY(val.cost)}</td>
                    <td style={{ padding: theme.spacing.sm, textAlign: 'right', fontSize: theme.typography.body, color: val.profit >= 0 ? theme.colors.success : theme.colors.danger }}>₺{formatTRY(val.profit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Revenue export buttons */}
            <div style={{ display: 'flex', gap: theme.spacing.sm, marginTop: theme.spacing.lg }}>
              <Button size="sm" variant="outline" onClick={() => {
                const brk = revenueData.breakdown || {};
                const rows = Object.entries(brk).map(([key, val]: [string, any]) => ({
                  'Rapor Türü': key === 'rentals' ? 'Kiralama' : key === 'tours' ? 'Günlük Tur' : key === 'hotels' ? 'Otel' : key === 'internationalTours' ? 'Yurtdışı Tur' : key,
                  'Adet': val.count,
                  'Gelir': `₺${formatTRY(val.revenue)}`,
                  'Gider': `₺${formatTRY(val.cost)}`,
                  'Kâr': `₺${formatTRY(val.profit)}`,
                }));
                const ws = XLSX.utils.json_to_sheet(rows);
                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, 'Gelir');
                XLSX.writeFile(wb, `Gelir_Raporu_${startDate || 'tum'}_${endDate || 'tum'}.xlsx`);
              }}>
                Excel'e Aktar
              </Button>
              <Button size="sm" variant="outline" onClick={() => {
                const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
                doc.setFontSize(16);
                doc.text('Gelir Raporu', 14, 15);
                const head = [['Rapor Türü', 'Adet', 'Gelir', 'Gider', 'Kâr']];
                const brk = revenueData.breakdown || {};
                const body = Object.entries(brk).map(([key, val]: [string, any]) => [
                  key === 'rentals' ? 'Kiralama' : key === 'tours' ? 'Günlük Tur' : key === 'hotels' ? 'Otel' : key === 'internationalTours' ? 'Yurtdışı Tur' : key,
                  String(val.count),
                  `₺${formatTRY(val.revenue)}`,
                  `₺${formatTRY(val.cost)}`,
                  `₺${formatTRY(val.profit)}`,
                ]);
                autoTable(doc, { head, body, startY: 22, theme: 'grid', styles: { fontSize: 8 }, headStyles: { fillColor: [30, 41, 59] } });
                doc.save(`Gelir_Raporu_${startDate || 'tum'}_${endDate || 'tum'}.pdf`);
              }}>
                PDF'e Aktar
              </Button>
            </div>
          </div>
        ) : data && data.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: theme.typography.small }}>
              <thead>
                <tr style={{ background: theme.colors.surface, borderBottom: `2px solid ${theme.colors.border}` }}>
                  {columns.map(col => (
                    <th key={col.key} style={{ padding: `${theme.spacing.sm} ${theme.spacing.md}`, textAlign: 'left', fontWeight: 600, color: theme.colors.textSecondary, whiteSpace: 'nowrap' }}>{col.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((row, idx) => (
                  <tr key={row.id || idx} style={{ borderBottom: `1px solid ${theme.colors.borderLight}`, background: idx % 2 === 0 ? 'transparent' : theme.colors.surface }}>
                    {columns.map(col => (
                      <td key={col.key} style={{ padding: `${theme.spacing.sm} ${theme.spacing.md}`, color: theme.colors.textPrimary, whiteSpace: 'nowrap' }}>
                        {col.render ? col.render(row) : row[col.key] ?? '-'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ textAlign: 'center', padding: theme.spacing.xxl, color: theme.colors.textLight }}>Seçili tarihlerde kayıt bulunamadı.</p>
        )}
      </Card>
    </div>
  );
}

export default ReportsPage;
