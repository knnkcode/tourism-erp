import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { theme } from '../theme';

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('E-posta ve şifre gereklidir.');
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Giriş başarılı!');
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        const user = JSON.parse(savedUser);
        if (user.role === 'DRIVER') {
          navigate('/driver');
        } else {
          navigate('/');
        }
      } else {
        navigate('/');
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Giriş yapılırken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: `linear-gradient(135deg, ${theme.colors.sidebarBg} 0%, ${theme.colors.primary} 100%)`,
      padding: theme.spacing.md,
    }}>
      <div style={{
        width: '100%', maxWidth: '420px',
        backgroundColor: theme.colors.cardBackground,
        borderRadius: theme.borderRadius.lg,
        border: `1px solid ${theme.colors.border}`,
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
        padding: theme.spacing.xl,
        animation: 'slideUp 0.3s ease-out',
      }}>
        <div style={{ textAlign: 'center', marginBottom: theme.spacing.xl }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: theme.borderRadius.md,
            background: theme.colors.primary, display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: '28px', margin: '0 auto 16px',
          }}>✈️</div>
          <h1 style={{ fontSize: theme.typography.h2, fontWeight: 700, color: theme.colors.textPrimary, margin: 0 }}>
            Turizm ERP
          </h1>
          <p style={{ fontSize: theme.typography.small, color: theme.colors.textLight, margin: `${theme.spacing.xs} 0 0` }}>
            Yönetim Sistemine Hoş Geldiniz
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.xs }}>
            <label style={{ fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              E-posta / Kullanıcı Adı
            </label>
            <input
              type="text"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="ornek@mail.com"
              style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`, fontSize: theme.typography.body,
                color: theme.colors.textPrimary, background: theme.colors.cardBackground,
                border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s',
              }}
              onFocus={e => { e.currentTarget.style.borderColor = theme.colors.primary; }}
              onBlur={e => { e.currentTarget.style.borderColor = theme.colors.border; }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.xs }}>
            <label style={{ fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              Şifre
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`, fontSize: theme.typography.body,
                color: theme.colors.textPrimary, background: theme.colors.cardBackground,
                border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s',
              }}
              onFocus={e => { e.currentTarget.style.borderColor = theme.colors.primary; }}
              onBlur={e => { e.currentTarget.style.borderColor = theme.colors.border; }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
              fontSize: theme.typography.body, fontWeight: 600,
              color: theme.colors.white, background: theme.colors.primary,
              border: 'none', borderRadius: theme.borderRadius.md,
              cursor: loading ? 'wait' : 'pointer', opacity: loading ? 0.7 : 1,
              transition: 'opacity 0.2s', fontFamily: theme.typography.fontFamily,
              marginTop: theme.spacing.sm,
            }}
          >
            {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
          </button>
        </form>

        <div style={{
          marginTop: theme.spacing.xl, padding: theme.spacing.md,
          background: theme.colors.background, borderRadius: theme.borderRadius.md,
          border: `1px solid ${theme.colors.border}`,
        }}>
          <p style={{ margin: 0, fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 500, marginBottom: theme.spacing.sm }}>
            Test Hesapları
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: theme.typography.xs, color: theme.colors.textSecondary }}>
            <span>Süper Admin: <strong>admin</strong> / <strong>admin123</strong></span>
            <span>Operatör: <strong>operator</strong> / <strong>user123</strong></span>
            <span>Şoför: <strong>driver</strong> / <strong>user123</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
