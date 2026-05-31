import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { theme } from '../theme';

interface DriverTour {
  id: number; tourName: string; startDate: string; endDate: string;
  customerName: string; vehiclePlate: string; status: string;
}

const DriverDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [tours, setTours] = useState<DriverTour[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTours = async () => {
      try {
        const res = await api.get('/tours');
        const allTours: DriverTour[] = res.data.data || res.data;
        const assigned = allTours.filter((t: any) => {
          const driverName = (t.driverName || '').toLowerCase();
          const userName = (user?.name || '').toLowerCase();
          return driverName.includes(userName) || userName.includes(driverName);
        });
        setTours(assigned.length > 0 ? assigned : allTours);
      } catch { /* silent */ }
      finally { setLoading(false); }
    };
    fetchTours();
  }, [user]);

  return (
    <div style={{ padding: theme.spacing.lg, maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.spacing.lg }}>
        <div>
          <h1 style={{ fontSize: theme.typography.h1, fontWeight: 700, color: theme.colors.textPrimary, margin: 0 }}>
            Şoför Paneli
          </h1>
          <p style={{ fontSize: theme.typography.small, color: theme.colors.textLight, margin: `${theme.spacing.xs} 0 0` }}>
            Hoş geldiniz, {user?.name}
          </p>
        </div>
        <button
          onClick={logout}
          style={{
            padding: `${theme.spacing.sm} ${theme.spacing.md}`, fontSize: theme.typography.small,
            color: theme.colors.textSecondary, background: 'none', border: `1px solid ${theme.colors.border}`,
            borderRadius: theme.borderRadius.md, cursor: 'pointer', fontFamily: theme.typography.fontFamily,
          }}
        >
          Çıkış Yap
        </button>
      </div>

      <div style={{
        backgroundColor: theme.colors.cardBackground, borderRadius: theme.borderRadius.lg,
        border: `1px solid ${theme.colors.border}`, padding: theme.spacing.lg,
      }}>
        <h2 style={{ fontSize: theme.typography.h3, fontWeight: 600, color: theme.colors.textPrimary, margin: 0, marginBottom: theme.spacing.md }}>
          Atanan Turlarım
        </h2>

        {loading ? (
          <p style={{ color: theme.colors.textLight }}>Yükleniyor...</p>
        ) : tours.length === 0 ? (
          <p style={{ color: theme.colors.textLight }}>Size atanmış bir tur bulunmamaktadır.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.sm }}>
            {tours.map(tour => (
              <div key={tour.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: theme.spacing.md, borderRadius: theme.borderRadius.md,
                background: theme.colors.background, border: `1px solid ${theme.colors.border}`,
              }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <strong style={{ fontSize: theme.typography.body, color: theme.colors.textPrimary }}>
                    {tour.tourName}
                  </strong>
                  <span style={{ fontSize: theme.typography.small, color: theme.colors.textLight }}>
                    {tour.customerName} · {tour.vehiclePlate}
                  </span>
                  <span style={{ fontSize: theme.typography.xs, color: theme.colors.textLight }}>
                    {tour.startDate} → {tour.endDate}
                  </span>
                </div>
                <span style={{
                  fontSize: theme.typography.xs, fontWeight: 600, padding: '4px 10px',
                  borderRadius: theme.borderRadius.sm, border: `1px solid ${
                    tour.status === 'AKTİF' ? theme.colors.success : theme.colors.border
                  }`, color: tour.status === 'AKTİF' ? theme.colors.success : theme.colors.textLight,
                }}>
                  {tour.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DriverDashboard;
