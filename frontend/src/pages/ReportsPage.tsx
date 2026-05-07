import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { theme } from '../theme';
import StatCard from '../components/ui/StatCard';
import Card from '../components/ui/Card';

function formatTRY(value: number): string {
  if (!value && value !== 0) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function ReportsPage() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [hotels, setHotels] = useState<any[]>([]);
  const [tours, setTours] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/vehicles'),
      api.get('/drivers'),
      api.get('/hotels'),
      api.get('/international-tours')
    ]).then(([vRes, dRes, hRes, tRes]) => {
      setVehicles(Array.isArray(vRes.data) ? vRes.data : vRes.data?.data || []);
      setDrivers(Array.isArray(dRes.data) ? dRes.data : dRes.data?.data || []);
      setHotels(Array.isArray(hRes.data) ? hRes.data : hRes.data?.data || []);
      setTours(Array.isArray(tRes.data) ? tRes.data : tRes.data?.data || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const totalVehicles = vehicles.length;
  const ozmalVehicles = vehicles.filter((v: any) => v.isOzmal === 'yes').length;
  const rentalVehicles = vehicles.filter((v: any) => v.status === 'KİRALI').length;
  const availableVehicles = vehicles.filter((v: any) => v.status === 'MÜSAİT').length;
  const maintenanceVehicles = vehicles.filter((v: any) => v.status === 'BAKIMDA').length;

  const yearlyVehicleCosts = vehicles.reduce((sum: number, v: any) =>
    sum + (v.insuranceCost || 0) + (v.cascoCost || 0) + (v.mtvCost || 0) + (v.maintenanceCost || 0), 0);
  const monthlyVehicleCosts = yearlyVehicleCosts / 12;
  const ozmalYearlyCosts = vehicles.filter((v: any) => v.isOzmal === 'yes').reduce((sum: number, v: any) =>
    sum + (v.insuranceCost || 0) + (v.cascoCost || 0) + (v.mtvCost || 0) + (v.maintenanceCost || 0), 0);

  const totalDrivers = drivers.length;
  const activeDrivers = drivers.filter((d: any) => d.status === 'aktif').length;
  const passiveDrivers = drivers.filter((d: any) => d.status === 'pasif').length;
  const assignedDrivers = vehicles.filter((v: any) => v.driverId).length;
  const availableDrivers = totalDrivers - assignedDrivers;

  const monthlyDriverSalaries = drivers.reduce((sum: number, d: any) => sum + (d.monthlySalary || 0), 0);
  const yearlyDriverSalaries = monthlyDriverSalaries * 12;

  const hotelRevenue = hotels.reduce((sum: number, h: any) => sum + (h.salePrice || 0), 0);
  const hotelCosts = hotels.reduce((sum: number, h: any) => sum + (h.supplyCost || 0) + (h.commission || 0), 0);
  const hotelProfit = hotelRevenue - hotelCosts;

  const tourRevenue = tours.reduce((sum: number, t: any) => sum + (t.salePrice || 0), 0);
  const tourCosts = tours.reduce((sum: number, t: any) => sum + (t.supplyCost || 0) + (t.commissionFixed || 0), 0);
  const tourProfit = tourRevenue - tourCosts;

  const totalRevenue = hotelRevenue + tourRevenue;
  const totalCosts = hotelCosts + tourCosts + yearlyVehicleCosts + yearlyDriverSalaries;
  const netProfit = hotelProfit + tourProfit - yearlyVehicleCosts - yearlyDriverSalaries;

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: theme.spacing.lg }}>
      <div style={{ width: '40px', height: '40px', border: `3px solid ${theme.colors.border}`, borderTopColor: theme.colors.primary, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <p style={{ color: theme.colors.textLight }}>Yükleniyor...</p>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.xl, padding: theme.spacing.xl, maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`, borderRadius: theme.borderRadius.xl, padding: `${theme.spacing.xl} ${theme.spacing.xxl}`, color: theme.colors.white, boxShadow: `0 8px 32px ${theme.colors.primary}30` }}>
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 700 }}>📈 Raporlar</h1>
        <p style={{ margin: `${theme.spacing.sm} 0 0`, opacity: 0.9, fontSize: theme.typography.body }}>İşletmenizin tüm operasyonel raporları</p>
      </div>

      {/* Financial Summary */}
      <Card padding="lg">
        <h3 style={{ margin: `0 0 ${theme.spacing.lg}`, fontSize: theme.typography.h3, fontWeight: 700, color: theme.colors.textPrimary, display: 'flex', alignItems: 'center', gap: theme.spacing.md }}>
          💰 Genel Finansal Özet
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: theme.spacing.lg }}>
          <StatCard title="Toplam Gelir" value={`₺${formatTRY(totalRevenue)}`} color="success" icon="💰" />
          <StatCard title="Toplam Gider" value={`₺${formatTRY(totalCosts)}`} color="danger" icon="📉" />
          <StatCard title="Net Kar/Zarar" value={`₺${formatTRY(netProfit)}`} color={netProfit >= 0 ? "success" : "danger"} icon="📈" />
        </div>
      </Card>

      {/* Vehicle Reports */}
      <Card padding="lg">
        <h3 style={{ margin: `0 0 ${theme.spacing.lg}`, fontSize: theme.typography.h3, fontWeight: 700, color: theme.colors.textPrimary }}>🚗 Araç Raporları</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: theme.spacing.lg, marginBottom: theme.spacing.lg }}>
          <StatCard title="Toplam Araç" value={totalVehicles} color="textPrimary" icon="🚗" />
          <StatCard title="Özmal Araç" value={ozmalVehicles} color="success" icon="✅" />
          <StatCard title="Kiralık Araç" value={rentalVehicles} color="warning" icon="🔑" />
          <StatCard title="Müsait Araç" value={availableVehicles} color="primary" icon="🟢" />
          <StatCard title="Bakımdaki" value={maintenanceVehicles} color="danger" icon="🔧" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: theme.spacing.md }}>
          <div style={{ padding: theme.spacing.md, background: theme.colors.surface, borderRadius: theme.borderRadius.md }}>
            <p style={{ margin: '0 0 4px', fontSize: theme.typography.xs, color: theme.colors.textLight }}>Yıllık Araç Gideri</p>
            <p style={{ margin: 0, fontSize: theme.typography.h2, fontWeight: 700, color: theme.colors.danger }}>₺{formatTRY(yearlyVehicleCosts)}</p>
          </div>
          <div style={{ padding: theme.spacing.md, background: theme.colors.surface, borderRadius: theme.borderRadius.md }}>
            <p style={{ margin: '0 0 4px', fontSize: theme.typography.xs, color: theme.colors.textLight }}>Aylık Ortalama Gider</p>
            <p style={{ margin: 0, fontSize: theme.typography.h2, fontWeight: 700, color: theme.colors.danger }}>₺{formatTRY(monthlyVehicleCosts)}</p>
          </div>
          <div style={{ padding: theme.spacing.md, background: theme.colors.surface, borderRadius: theme.borderRadius.md }}>
            <p style={{ margin: '0 0 4px', fontSize: theme.typography.xs, color: theme.colors.textLight }}>Özmal Araç Yıllık Gider</p>
            <p style={{ margin: 0, fontSize: theme.typography.h2, fontWeight: 700, color: theme.colors.success }}>₺{formatTRY(ozmalYearlyCosts)}</p>
          </div>
        </div>
      </Card>

      {/* Driver Reports */}
      <Card padding="lg">
        <h3 style={{ margin: `0 0 ${theme.spacing.lg}`, fontSize: theme.typography.h3, fontWeight: 700, color: theme.colors.textPrimary }}>👨‍✈️ Şoför Raporları</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: theme.spacing.lg, marginBottom: theme.spacing.lg }}>
          <StatCard title="Toplam Şoför" value={totalDrivers} color="textPrimary" icon="👨‍✈️" />
          <StatCard title="Aktif" value={activeDrivers} color="success" icon="🟢" />
          <StatCard title="Pasif" value={passiveDrivers} color="textLight" icon="⚪️" />
          <StatCard title="Atanmış" value={assignedDrivers} color="primary" icon="🚗" />
          <StatCard title="Müsait" value={availableDrivers} color="warning" icon="✅" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: theme.spacing.md }}>
          <div style={{ padding: theme.spacing.md, background: theme.colors.surface, borderRadius: theme.borderRadius.md }}>
            <p style={{ margin: '0 0 4px', fontSize: theme.typography.xs, color: theme.colors.textLight }}>Aylık Şoför Maaşı</p>
            <p style={{ margin: 0, fontSize: theme.typography.h2, fontWeight: 700, color: theme.colors.danger }}>₺{formatTRY(monthlyDriverSalaries)}</p>
          </div>
          <div style={{ padding: theme.spacing.md, background: theme.colors.surface, borderRadius: theme.borderRadius.md }}>
            <p style={{ margin: '0 0 4px', fontSize: theme.typography.xs, color: theme.colors.textLight }}>Yıllık Şoför Maaşı</p>
            <p style={{ margin: 0, fontSize: theme.typography.h2, fontWeight: 700, color: theme.colors.danger }}>₺{formatTRY(yearlyDriverSalaries)}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default ReportsPage;
