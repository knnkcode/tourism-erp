import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Car, CircleCheck, UserCog, Route, Truck, AlertTriangle, Gauge, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { theme } from '../theme';
import Card from '../components/ui/Card';
import StatusBadge from '../components/ui/StatusBadge';

interface StatCardData {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  path: string;
}

interface SummaryItem {
  label: string;
  value: number;
  color: string;
  path: string;
}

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

  const statCards: StatCardData[] = [
    { title: 'Turdaki Araçlar', value: vehiclesOnTour.length, icon: <Car size={20} />, color: '#d97706', bgColor: '#fef3c7', path: '/vehicles' },
    { title: 'Müsait Araçlar', value: availableVehicles.length, icon: <CircleCheck size={20} />, color: '#059669', bgColor: '#d1fae5', path: '/vehicles' },
    { title: 'Müsait Şoförler', value: availableDrivers.length, icon: <UserCog size={20} />, color: '#3b82f6', bgColor: '#dbeafe', path: '/drivers' },
    { title: 'Aktif Turlar', value: activeTours.length, icon: <Route size={20} />, color: '#0284c7', bgColor: '#e0f2fe', path: '/active-tours' },
  ];

  const summaryItems: SummaryItem[] = [
    { label: 'Toplam Araç', value: vehicles.length, color: theme.colors.primary, path: '/vehicles' },
    { label: 'Toplam Şoför', value: drivers.length, color: theme.colors.info, path: '/drivers' },
    { label: 'Aktif Tur', value: activeTours.length, color: theme.colors.success, path: '/active-tours' },
    { label: 'Özmal Araç', value: ozmalVehicles.length, color: theme.colors.warning, path: '/vehicles' },
    { label: 'Kirada Araç', value: vehiclesOnTour.length, color: theme.colors.danger, path: '/vehicles' },
    { label: 'Müsait Araç', value: availableVehicles.length, color: theme.colors.success, path: '/vehicles' },
  ];

  if (loading) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', height: '60vh', gap: '16px',
      }}>
        <div style={{
          width: '36px', height: '36px',
          border: '3px solid #e2e8f0',
          borderTopColor: '#3b82f6',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        <p style={{ color: '#64748b', fontSize: '14px', margin: 0 }}>Yükleniyor...</p>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: '24px',
      maxWidth: '1400px', margin: '0 auto',
      animation: 'fadeIn 0.4s ease',
    }}>
      {/* Page Header */}
      <div>
        <h1 style={{
          margin: 0, fontSize: '22px', fontWeight: 700,
          color: '#0f172a', letterSpacing: '-0.01em',
        }}>
          Hızlı Bakış
        </h1>
        <p style={{
          margin: '4px 0 0', fontSize: '14px', color: '#64748b',
        }}>
          Operasyon özeti ve anlık durum bilgileri
        </p>
      </div>

      {/* KPI Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '16px',
      }}>
        {statCards.map((card, idx) => (
          <div
            key={idx}
            onClick={() => navigate(card.path)}
            style={{
              background: '#ffffff',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              padding: '20px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 3px 0 rgba(0,0,0,0.04)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 4px 12px 0 rgba(0,0,0,0.08)';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.borderColor = '#cbd5e1';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 1px 3px 0 rgba(0,0,0,0.04)';
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.borderColor = '#e2e8f0';
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <div style={{
                width: '40px', height: '40px', borderRadius: '10px',
                background: card.bgColor, color: card.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {card.icon}
              </div>
              <div style={{
                fontSize: '12px', color: '#94a3b8', fontWeight: 500,
                display: 'flex', alignItems: 'center', gap: '4px',
              }}>
                <span>Ayrıntı</span>
                <ArrowRight size={12} />
              </div>
            </div>
            <p style={{
              margin: 0, fontSize: '28px', fontWeight: 700,
              color: '#0f172a', lineHeight: 1.1, letterSpacing: '-0.02em',
            }}>
              {card.value}
            </p>
            <p style={{
              margin: '6px 0 0', fontSize: '13px', fontWeight: 500,
              color: '#64748b',
            }}>
              {card.title}
            </p>
          </div>
        ))}
      </div>

      {/* Summary Section */}
      <Card
        title="Özet Bilgiler"
        padding="lg"
        extra={
          <div style={{
            width: '32px', height: '32px', borderRadius: '8px',
            background: '#f1f5f9', display: 'flex', alignItems: 'center',
            justifyContent: 'center', color: '#64748b',
          }}>
            <Gauge size={16} />
          </div>
        }
      >
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '12px',
        }}>
          {summaryItems.map((item, idx) => (
            <div
              key={idx}
              style={{
                textAlign: 'center',
                padding: '20px 16px',
                background: `${item.color}06`,
                borderRadius: '10px',
                border: `1px solid ${item.color}15`,
                transition: 'all 0.2s ease',
                cursor: 'pointer',
              }}
              onClick={() => navigate(item.path)}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.06)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{
                fontSize: '24px', fontWeight: 700, color: item.color,
                lineHeight: 1.2, letterSpacing: '-0.02em',
              }}>
                {item.value}
              </div>
              <div style={{
                fontSize: '12px', color: '#64748b', marginTop: '4px',
                fontWeight: 500, textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}>
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Vehicle Status List */}
      <Card
        title="Son Araç Durumları"
        extra={
          <button
            onClick={() => navigate('/vehicles')}
            style={{
              padding: '6px 14px', fontSize: '13px', fontWeight: 500,
              color: '#3b82f6', background: '#eff6ff',
              border: '1px solid #bfdbfe', borderRadius: '8px',
              cursor: 'pointer', fontFamily: "'Inter', sans-serif",
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#dbeafe'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#eff6ff'; }}
          >
            Tümünü Gör
          </button>
        }
      >
        <div style={{
          display: 'flex', flexDirection: 'column', gap: '8px',
          maxHeight: '300px', overflowY: 'auto',
        }}>
          {vehicles.slice(0, 5).map((v: any, idx: number) => (
            <div
              key={idx}
              style={{
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'center', padding: '10px 14px',
                background: '#f8fafc', borderRadius: '8px',
                border: '1px solid #f1f5f9',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#f1f5f9';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#f8fafc';
                e.currentTarget.style.borderColor = '#f1f5f9';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '8px',
                  background: '#e2e8f0', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', color: '#64748b',
                }}>
                  <Truck size={16} />
                </div>
                <div>
                  <p style={{
                    margin: 0, fontSize: '14px', fontWeight: 600,
                    color: '#0f172a',
                  }}>
                    {v.brand} {v.model}
                  </p>
                  <p style={{
                    margin: '2px 0 0', fontSize: '12px',
                    color: '#94a3b8', fontFamily: "'JetBrains Mono', monospace",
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
