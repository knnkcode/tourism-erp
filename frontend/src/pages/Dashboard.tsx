import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { theme } from '../theme';
import StatCard from '../components/ui/StatCard';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import StatusBadge from '../components/ui/StatusBadge';

function Dashboard() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [tours, setTours] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/vehicles'),
      api.get('/drivers'),
      api.get('/tours')
    ]).then(([vehiclesRes, driversRes, toursRes]) => {
      setVehicles(Array.isArray(vehiclesRes.data) ? vehiclesRes.data : vehiclesRes.data?.data || []);
      setDrivers(Array.isArray(driversRes.data) ? driversRes.data : driversRes.data?.data || []);
      setTours(Array.isArray(toursRes.data) ? toursRes.data : toursRes.data?.data || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const vehiclesOnTour = vehicles.filter((v: any) => v.status === 'KİRALI');
  const availableVehicles = vehicles.filter((v: any) => v.status === 'MÜSAİT');
  const assignedDriverIds = vehicles.filter((v: any) => v.driverId).map((v: any) => v.driverId);
  const availableDrivers = drivers.filter((d: any) => !assignedDriverIds.includes(d.id));
  const activeTours = tours.filter((t: any) => t.status === 'AKTİF');
  const ozmalVehicles = vehicles.filter((v: any) => v.isOzmal === 'yes');

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '60vh',
        gap: theme.spacing.lg,
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: `3px solid ${theme.colors.border}`,
          borderTopColor: theme.colors.primary,
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        <p style={{ color: theme.colors.textLight, fontSize: theme.typography.body }}>Yükleniyor...</p>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing.xl,
      maxWidth: '1400px',
      margin: '0 auto',
      animation: 'fadeIn 0.4s ease',
    }}>
      {/* Header */}
      <div style={{
        background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 50%, #1e40af 100%)`,
        borderRadius: theme.borderRadius.xl,
        padding: `${theme.spacing.xl} ${theme.spacing.xxl}`,
        color: theme.colors.white,
        boxShadow: `0 8px 32px ${theme.colors.primary}30`,
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute',
          top: '-30px',
          right: '-30px',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.05)',
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-50px',
          left: '-20px',
          width: '150px',
          height: '150px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.03)',
        }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{
            margin: 0,
            fontSize: '28px',
            fontWeight: 700,
            marginBottom: theme.spacing.xs,
          }}>
            📊 Dashboard
          </h1>
          <p style={{
            margin: 0,
            opacity: 0.9,
            fontSize: theme.typography.body,
            fontWeight: 400,
          }}>
            Filo durumunu ve şoför bilgilerini anlık takip edin
          </p>
        </div>
      </div>

      {/* Stat Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: theme.spacing.lg,
      }}>
        <StatCard
          title="Turdaki Araçlar"
          value={vehiclesOnTour.length}
          icon="🚐"
          color="warning"
          onClick={() => navigate('/vehicles')}
        />
        <StatCard
          title="Müsait Araçlar"
          value={availableVehicles.length}
          icon="✅"
          color="success"
          onClick={() => navigate('/vehicles')}
        />
        <StatCard
          title="Müsait Şoförler"
          value={availableDrivers.length}
          icon="👨‍✈️"
          color="primary"
          onClick={() => navigate('/drivers')}
        />
        <StatCard
          title="Aktif Turlar"
          value={activeTours.length}
          icon="🌍"
          color="info"
          onClick={() => navigate('/active-tours')}
        />
      </div>

      {/* Summary Section */}
      <Card title="Özet Bilgiler" padding="lg">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: theme.spacing.md,
        }}>
          {[
            { label: 'Toplam Araç', value: vehicles.length, color: 'primary', path: '/vehicles' },
            { label: 'Toplam Şoför', value: drivers.length, color: 'info', path: '/drivers' },
            { label: 'Aktif Tur', value: activeTours.length, color: 'success', path: '/active-tours' },
            { label: 'Özmal Araç', value: ozmalVehicles.length, color: 'warning', path: '/vehicles' },
            { label: 'Kirada Araç', value: vehiclesOnTour.length, color: 'danger', path: '/vehicles' },
            { label: 'Müsait Araç', value: availableVehicles.length, color: 'success', path: '/vehicles' },
          ].map((item, idx) => (
            <div
              key={idx}
              style={{
                textAlign: 'center',
                padding: theme.spacing.lg,
                background: `${theme.colors[item.color as keyof typeof theme.colors]}08`,
                borderRadius: theme.borderRadius.lg,
                border: `1px solid ${theme.colors[item.color as keyof typeof theme.colors]}20`,
                transition: `all ${theme.transitions.fast}`,
                cursor: 'pointer',
              }}
              onClick={() => navigate(item.path)}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = theme.shadows.sm;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{
                fontSize: '28px',
                fontWeight: 700,
                color: theme.colors[item.color as keyof typeof theme.colors],
                lineHeight: 1.2,
              }}>
                {item.value}
              </div>
              <div style={{
                fontSize: theme.typography.small,
                color: theme.colors.textLight,
                marginTop: theme.spacing.xs,
                fontWeight: 500,
              }}>
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Recent Activity - Vehicle List */}
      <Card
        title="Son Araç Durumları"
        extra={
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/vehicles')}
          >
            Tümünü Gör
          </Button>
        }
      >
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: theme.spacing.sm,
          maxHeight: '300px',
          overflowY: 'auto',
        }}>
          {vehicles.slice(0, 5).map((v: any, idx: number) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                background: theme.colors.surface,
                borderRadius: theme.borderRadius.md,
                border: `1px solid ${theme.colors.border}`,
                transition: `all ${theme.transitions.fast}`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = theme.colors.surfaceHover;
                e.currentTarget.style.borderColor = theme.colors.primary;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = theme.colors.surface;
                e.currentTarget.style.borderColor = theme.colors.border;
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.md }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: theme.borderRadius.md,
                  background: `${theme.colors.primary}15`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px',
                }}>
                  🚗
                </div>
                <div>
                  <p style={{
                    margin: 0,
                    fontSize: theme.typography.body,
                    fontWeight: 600,
                    color: theme.colors.textPrimary,
                  }}>
                    {v.brand} {v.model}
                  </p>
                  <p style={{
                    margin: 0,
                    fontSize: theme.typography.xs,
                    color: theme.colors.textLight,
                    fontFamily: theme.typography.fontFamilyMono,
                  }}>
                    {v.plate}
                  </p>
                </div>
              </div>
              <StatusBadge
                status={
                  v.status === 'MÜSAİT' ? 'success' :
                  v.status === 'KİRALI' ? 'danger' : 'warning'
                }
                text={v.status}
                size="sm"
              />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export default Dashboard;

