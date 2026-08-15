import React, { useState, useEffect } from 'react';
import { Info, Pencil, Trash2, Plus, Car, Gauge, Fuel, Calendar, AlertTriangle, Wrench, CheckCircle, XCircle } from 'lucide-react';
import api from '../services/api';
import { theme } from '../theme';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Table, { Column } from '../components/ui/Table';
import Card from '../components/ui/Card';
import StatusBadge from '../components/ui/StatusBadge';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '../components/ui/DropdownMenu';
import { toast } from 'sonner';
import { Vehicle } from '../types';
import { formatNumberInput } from '../utils/format';
import { useAuth } from '../context/AuthContext';

function formatDateDDMMYYYY(dateStr: string): string {
  if (!dateStr) return '—';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

function remainingDaysBadge(dateStr: string): React.ReactNode {
  if (!dateStr) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const end = new Date(dateStr);
  end.setHours(0, 0, 0, 0);
  const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diff < 0) return <span style={{ display: 'inline-block', marginLeft: '8px', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 600, background: '#fef2f2', color: '#dc2626' }}>Süresi doldu</span>;
  if (diff <= 30) return <span style={{ display: 'inline-block', marginLeft: '8px', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 600, background: '#fef2f2', color: '#dc2626' }}>{diff} gün kaldı</span>;
  return null;
}

const carBrands: Record<string, string[]> = {
  'ALFA ROMEO': ['Giulia', 'Stelvio', 'Tonale', 'Junior', 'Giulietta', 'MiTo'],
  'ASTON MARTIN': ['DB11', 'DB12', 'DBX', 'Vantage', 'DBS', 'DBX707'],
  'AUDI': ['A1', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'Q2', 'Q3', 'Q5', 'Q7', 'Q8', 'e-tron', 'Q4 e-tron', 'Q6 e-tron', 'Q8 e-tron', 'RS3', 'RS4', 'RS5', 'RS6', 'RS7', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'SQ5', 'SQ7', 'TT', 'R8'],
  'BENTLEY': ['Bentayga', 'Continental GT', 'Flying Spur', 'Mulsanne'],
  'BMW': ['1 Serisi', '2 Serisi', '3 Serisi', '4 Serisi', '5 Serisi', '6 Serisi', '7 Serisi', '8 Serisi', 'X1', 'X2', 'X3', 'X4', 'X5', 'X6', 'X7', 'XM', 'i3', 'i4', 'i5', 'i7', 'i8', 'iX', 'iX1', 'iX3', 'M3', 'M4', 'M5', 'M8', 'Z4'],
  'BYD': ['Atto 3', 'Dolphin', 'Seal', 'Seal U DM-i', 'Seal U EV', 'Seal 07', 'Han', 'Tang', 'Seagull', 'Yuan Plus', 'Yuan Pro'],
  'CHEVROLET': ['Aveo', 'Blazer', 'Camaro', 'Captiva', 'Corvette', 'Cruze', 'Equinox', 'Malibu', 'Silverado', 'Spark', 'Tahoe', 'Traverse', 'Trax'],
  'CHRYSLER': ['300C', 'Pacifica', 'Voyager', 'Grand Voyager'],
  'CITROEN': ['C1', 'C3', 'C4', 'C5', 'C3 Aircross', 'C4 Cactus', 'C4 Picasso', 'C5 Aircross', 'Berlingo', 'Jumpy', 'SpaceTourer', 'Ami'],
  'CUPRA': ['Leon', 'Formentor', 'Born', 'Ateca', 'Tavascan', 'Terramar'],
  'DACIA': ['Sandero', 'Duster', 'Logan', 'Jogger', 'Spring', 'Bigster'],
  'DS': ['DS 3', 'DS 4', 'DS 7', 'DS 9'],
  'FERRARI': ['296 GTB', '812 Superfast', 'F8 Tributo', 'Purosangue', 'SF90 Stradale', 'Roma', 'Portofino', 'LaFerrari'],
  'FIAT': ['500', '500X', '500L', 'Albea', 'Bravo', 'Cronos', 'Doblo', 'Ducato', 'Egea', 'Fiorino', 'Linea', 'Panda', 'Punto', 'Scudo', 'Strada', 'Tipo'],
  'FORD': ['B-Max', 'C-Max', 'EcoSport', 'Edge', 'Escape', 'Explorer', 'F-150', 'Focus', 'Kuga', 'Mondeo', 'Mustang', 'Mustang Mach-E', 'Puma', 'Ranger', 'Tourneo', 'Transit'],
  'HONDA': ['Accord', 'City', 'Civic', 'CR-V', 'HR-V', 'Jazz', 'NSX', 'e'],
  'HYUNDAI': ['Accent', 'Bayon', 'Creta', 'Elantra', 'i10', 'i20', 'i30', 'i40', 'IONIQ 5', 'IONIQ 6', 'Kona', 'Nexo', 'Santa Fe', 'Staria', 'Tucson', 'Veloster'],
  'JAGUAR': ['E-Pace', 'F-Pace', 'F-Type', 'I-Pace', 'XE', 'XF', 'XJ', 'XK'],
  'JEEP': ['Avenger', 'Cherokee', 'Compass', 'Gladiator', 'Grand Cherokee', 'Renegade', 'Wrangler'],
  'KIA': ['Ceed', 'EV6', 'EV9', 'Niro', 'Picanto', 'ProCeed', 'Rio', 'Seltos', 'Sorento', 'Soul', 'Sportage', 'Stinger', 'Stonic'],
  'LAMBORGHINI': ['Urus', 'Huracan', 'Revuelto', 'Temerario', 'Aventador'],
  'LAND ROVER': ['Defender', 'Discovery', 'Discovery Sport', 'Range Rover', 'Range Rover Sport', 'Range Rover Evoque', 'Range Rover Velar'],
  'LEXUS': ['ES', 'IS', 'LC', 'LM', 'LS', 'NX', 'RC', 'RX', 'UX', 'RZ'],
  'MASERATI': ['Ghibli', 'Grecale', 'Levante', 'MC20', 'Quattroporte', 'GranTurismo'],
  'MAZDA': ['2', '3', '6', 'CX-3', 'CX-5', 'CX-30', 'CX-60', 'CX-70', 'CX-80', 'CX-90', 'MX-5'],
  'MERCEDES': ['A-Serisi', 'AMG GT', 'B-Serisi', 'C-Serisi', 'CLA', 'CLS', 'E-Serisi', 'EQA', 'EQB', 'EQC', 'EQE', 'EQS', 'EQS SUV', 'G-Serisi', 'GLA', 'GLB', 'GLC', 'GLE', 'GLS', 'S-Serisi', 'SL', 'SLC', 'Sprinter', 'V-Class', 'Viano', 'Vito'],
  'MG': ['MG ZS', 'MG HS', 'MG4', 'MG5', 'MG EHS', 'MG3', 'MG Cyberster'],
  'MINI': ['Cooper', 'Clubman', 'Countryman', 'Aceman', 'John Cooper Works'],
  'MITSUBISHI': ['ASX', 'Colt', 'Eclipse Cross', 'L200', 'Outlander', 'Pajero', 'Space Star'],
  'NISSAN': ['Ariya', 'GT-R', 'Juke', 'Leaf', 'Micra', 'Navara', 'Pathfinder', 'Qashqai', 'X-Trail', 'Z'],
  'OPEL': ['Adam', 'Astra', 'Cascada', 'Combo', 'Corsa', 'Crossland', 'Grandland', 'Insignia', 'Karl', 'Mokka', 'Vivaro', 'Zafira'],
  'PEUGEOT': ['108', '208', '301', '308', '408', '508', '2008', '3008', '5008', 'Boxer', 'Partner', 'Rifter', 'Traveller', 'e-208', 'e-308'],
  'PORSCHE': ['718', '911', 'Boxster', 'Cayenne', 'Cayman', 'Macan', 'Panamera', 'Taycan'],
  'RENAULT': ['Arkana', 'Austral', 'Captur', 'Clio', 'Duster', 'Kadjar', 'Kangoo', 'Megane', 'Rafale', 'Symbol', 'Talisman', 'Twingo', 'Zoe'],
  'ROLLS-ROYCE': ['Ghost', 'Phantom', 'Cullinan', 'Spectre', 'Ghost Black Badge'],
  'SEAT': ['Alhambra', 'Arona', 'Ateca', 'Ibiza', 'Leon', 'Mii', 'Tarraco', 'Toledo'],
  'ŠKODA': ['Citigo', 'Enyaq', 'Fabia', 'Kamiq', 'Karoq', 'Kodiaq', 'Octavia', 'Rapid', 'Scala', 'Superb'],
  'SMART': ['Fortwo', 'Forfour', '#1', '#3', '#5'],
  'SSANGYONG': ['Korando', 'Musso', 'Rexton', 'Tivoli', 'Torres'],
  'SUBARU': ['BRZ', 'Forester', 'Impreza', 'Legacy', 'Levorg', 'Outback', 'Solterra', 'XV'],
  'SUZUKI': ['Across', 'Baleno', 'Ignis', 'Jimny', 'S-Cross', 'Swace', 'Swift', 'Vitara', 'SX4'],
  'TESLA': ['Model 3', 'Model Y', 'Model S', 'Model X', 'Cybertruck', 'Roadster'],
  'TOYOTA': ['Auris', 'bZ4X', 'C-HR', 'Camry', 'Corolla', 'GR86', 'GR Yaris', 'Hiace', 'Hilux', 'Land Cruiser', 'Proace', 'Proace City', 'RAV4', 'Supra', 'Yaris'],
  'VOLKSWAGEN': ['Caddy', 'Golf', 'ID.3', 'ID.4', 'ID.5', 'ID.7', 'ID.Buzz', 'Passat', 'Polo', 'Scirocco', 'T-Cross', 'T-Roc', 'Taigo', 'Tiguan', 'Touareg', 'Touran', 'Transporter', 'Amarok'],
  'VOLVO': ['C40', 'EX30', 'EX90', 'S60', 'S90', 'V60', 'V90', 'XC40', 'XC60', 'XC90'],
};

const carBrandsList = Object.keys(carBrands).sort();

function formatPlate(value: string): string {
  const cleaned = value.toUpperCase().replace(/[^0-9A-Z]/g, '');
  let city = '';
  let rest = '';
  for (let i = 0; i < cleaned.length; i++) {
    if (i < 2 && /[0-9]/.test(cleaned[i])) city += cleaned[i];
    else rest += cleaned[i];
  }
  let letters = '';
  let digits = '';
  for (const ch of rest) {
    if (/[A-Z]/.test(ch) && digits.length === 0 && letters.length < 3) letters += ch;
    else if (/[0-9]/.test(ch) && letters.length > 0 && digits.length < 4) digits += ch;
  }
  let result = city;
  if (letters) result += ' ' + letters;
  if (digits) result += ' ' + digits;
  return result;
}

function isValidPlate(plate: string): boolean {
  return [/^\d{2} [A-Z]{1} \d{4}$/, /^\d{2} [A-Z]{2} \d{4}$/, /^\d{2} [A-Z]{2} \d{3}$/, /^\d{2} [A-Z]{3} \d{2}$/, /^\d{2} [A-Z]{3} \d{3}$/]
    .some(p => p.test(plate));
}

function formatKm(value: string): string {
  const num = value.replace(/\D/g, '');
  if (!num) return '';
  return Number(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function formatVin(value: string): string {
  return value.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, '').slice(0, 17);
}

function isValidVin(vin: string): boolean {
  return vin === '' || /^[A-HJ-NPR-Z0-9]{17}$/.test(vin);
}

const STATUS_LABELS: Record<string, string> = {
  'MÜSAİT': 'Müsait',
  'KİRALI': 'Kirada',
  'BAKIMDA': 'Bakımda',
  'ARIZALI': 'Arızalı',
  'PASIF': 'Pasif'
};

const STATUS_COLORS: Record<string, 'success' | 'warning' | 'danger' | 'default'> = {
  'MÜSAİT': 'success',
  'KİRALI': 'danger',
  'BAKIMDA': 'warning',
  'ARIZALI': 'danger',
  'PASIF': 'default'
};

const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  'MÜSAİT': { bg: '#ecfdf5', text: '#065f46', dot: '#059669' },
  'KİRALI': { bg: '#fef2f2', text: '#991b1b', dot: '#dc2626' },
  'BAKIMDA': { bg: '#fff7ed', text: '#9a3412', dot: '#d97706' },
  'ARIZALI': { bg: '#fef2f2', text: '#991b1b', dot: '#dc2626' },
  'PASIF': { bg: '#f1f5f9', text: '#475569', dot: '#64748b' },
};

function StatusPill({ status }: { status: string }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES['PASIF'];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '6px',
      padding: '3px 10px', borderRadius: '20px',
      fontSize: '12px', fontWeight: 600,
      background: s.bg, color: s.text,
    }}>
      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: s.dot }} />
      {STATUS_LABELS[status] || status}
    </span>
  );
}

function VehiclesPage() {
  const { hasRole } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [vehicleTab, setVehicleTab] = useState<'active' | 'passive'>('active');
  const [showForm, setShowForm] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState<Vehicle | null>(null);
  const [maintenanceLogs, setMaintenanceLogs] = useState<any[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; id: number | null }>({ show: false, id: null });
  const [editingVehicle, setEditingVehicle] = useState<any>(null);
  const [statusUpdating, setStatusUpdating] = useState<number | null>(null);
  const [statusNoteModal, setStatusNoteModal] = useState<{
    show: boolean; vehicleId: number; newStatus: string; description: string; estimatedReturnDate: string; cost: string;
  }>({ show: false, vehicleId: 0, newStatus: '', description: '', estimatedReturnDate: '', cost: '' });

  const handleStatusChange = (vehicleId: number, newStatus: string, hasNote?: boolean) => {
    if (hasNote) {
      setStatusNoteModal({ show: true, vehicleId, newStatus, description: '', estimatedReturnDate: '', cost: '' });
      return;
    }
    if (newStatus === 'MÜSAİT') {
      setStatusUpdating(vehicleId);
      api.get(`/maintenance-logs?vehicleId=${vehicleId}`)
        .then(res => {
          const logs = Array.isArray(res.data) ? res.data : res.data?.data || [];
          const activeLogs = logs.filter((l: any) => !l.completed);
          return Promise.all(activeLogs.map((l: any) => api.put(`/maintenance-logs/${l.id}/complete`)));
        })
        .then(() => {
          loadVehicles();
          setVehicleTab('active');
          toast.success('Tüm bakım/arıza kayıtları kapatıldı, araç müsait duruma döndü');
        })
        .catch(() => toast.error('İşlem başarısız!'))
        .finally(() => setStatusUpdating(null));
      return;
    }
    doStatusUpdate(vehicleId, newStatus);
  };

  const doStatusUpdate = (vehicleId: number, newStatus: string, statusNote?: string) => {
    setStatusUpdating(vehicleId);
    const body: any = { status: newStatus };
    if (statusNote !== undefined) body.statusNote = statusNote;
    api.put(`/vehicles/${vehicleId}`, body)
      .then(() => {
        loadVehicles();
        if (manualStatuses.includes(newStatus)) {
          setVehicleTab('passive');
        } else {
          setVehicleTab('active');
        }
        toast.success(`Durum güncellendi: ${STATUS_LABELS[newStatus] || newStatus}`);
      })
      .catch(() => toast.error('Durum güncellenemedi!'))
      .finally(() => setStatusUpdating(null));
  };

  const confirmStatusNote = () => {
    const { vehicleId, newStatus, description, estimatedReturnDate, cost } = statusNoteModal;
    if (!description.trim()) {
      toast.warning('Açıklama zorunludur');
      return;
    }
    setStatusUpdating(vehicleId);
    api.post('/maintenance-logs', {
      vehicleId,
      statusType: newStatus,
      description,
      estimatedReturnDate: estimatedReturnDate || undefined,
      cost: cost ? Number(cost.replace(/\D/g, '')) : undefined
    })
      .then(() => {
        loadVehicles();
        setVehicleTab('passive');
        toast.success(`${STATUS_LABELS[newStatus] || newStatus} kaydı oluşturuldu`);
      })
      .catch(() => toast.error('Kayıt oluşturulamadı!'))
      .finally(() => setStatusUpdating(null));
    setStatusNoteModal({ show: false, vehicleId: 0, newStatus: '', description: '', estimatedReturnDate: '', cost: '' });
  };

  const [form, setForm] = useState({
    plate: '', brand: '', model: '', vehicleType: 'vip', segment: '', fuelType: '', year: '',
    ownerName: '', driverName: '', isOzmal: '', km: '', insuranceStartDate: '', hasCasco: '', cascoEndDate: '', vin: ''
  });

  const resetForm = () => setForm({
    plate: '', brand: '', model: '', vehicleType: 'vip', segment: '', fuelType: '', year: '',
    ownerName: '', driverName: '', isOzmal: '', km: '', insuranceStartDate: '', hasCasco: '', cascoEndDate: '', vin: ''
  });

  const loadVehicles = () => {
    api.get('/vehicles?type=vip')
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setVehicles(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => { loadVehicles(); }, []);

  useEffect(() => {
    if (showInfoModal) {
      setLogsLoading(true);
      api.get(`/maintenance-logs?vehicleId=${showInfoModal.id}`)
        .then(res => setMaintenanceLogs(Array.isArray(res.data) ? res.data : res.data?.data || []))
        .catch(() => setMaintenanceLogs([]))
        .finally(() => setLogsLoading(false));
    }
  }, [showInfoModal]);

  const handleCompleteLog = (logId: number) => {
    api.put(`/maintenance-logs/${logId}/complete`)
      .then(() => {
        setMaintenanceLogs(prev =>
          prev.map(l => l.id === logId ? { ...l, completed: true, completedAt: new Date().toISOString() } : l)
        );
        loadVehicles();
        toast.success('Kayıt kapatıldı');
      })
      .catch(() => toast.error('Kayıt kapatılamadı!'));
  };

  const handleDelete = (id: number) => setDeleteConfirm({ show: true, id });

  const confirmDelete = () => {
    if (!deleteConfirm.id) return;
    api.delete(`/vehicles/${deleteConfirm.id}`)
      .then(() => {
        loadVehicles();
        toast.success('Araç başarıyla silindi');
      });
    setDeleteConfirm({ show: false, id: null });
  };

  const handleSubmit = () => {
    if (!form.plate || !form.brand || !form.model || !form.segment || !form.fuelType || !form.year || !form.km || !form.isOzmal || !form.vin) {
      toast.warning('Lütfen tüm alanları doldurun!');
      return;
    }
    const yearNum = parseInt(form.year);
    if (!/^\d{4}$/.test(form.year) || yearNum < 1900 || yearNum > 2099) {
      toast.warning('Yıl 4 haneli olmalıdır (örn: 2024)');
      return;
    }
    const formattedPlate = formatPlate(form.plate);
    if (!isValidPlate(formattedPlate)) {
      toast.warning('Geçersiz plaka formatı! Örn: 34 AB 123, 06 ABC 12');
      return;
    }
    if (!editingVehicle) {
      const duplicate = vehicles.find(v => v.plate === formattedPlate);
      if (duplicate) {
        toast.warning('Bu plaka ile kayıtlı bir araç zaten mevcut!');
        return;
      }
    }
    if (!isValidVin(form.vin)) {
      toast.warning('Şasi numarası 17 haneli olmalı ve I, O, Q harfleri içermemelidir!');
      return;
    }
    const kmValue = form.km ? parseInt(form.km.replace(/\D/g, '') || '0') : 0;
    const submitData = {
      plate: formattedPlate,
      brand: form.brand,
      model: form.model.toUpperCase(),
      vehicleType: form.vehicleType,
      segment: form.segment,
      fuelType: form.fuelType,
      year: parseInt(form.year),
      ownerName: form.ownerName.toUpperCase(),
      driverName: form.driverName ? form.driverName.toUpperCase() : '',
      isOzmal: form.isOzmal === 'yes' ? 'yes' : '',
      km: kmValue,
      insuranceStartDate: form.insuranceStartDate,
      hasCasco: form.hasCasco,
      cascoEndDate: form.cascoEndDate,
      vin: form.vin,
    };
    const apiCall = editingVehicle
      ? api.put(`/vehicles/${editingVehicle.id}`, submitData)
      : api.post('/vehicles', submitData);
    apiCall.then(() => {
        setShowForm(false);
        setEditingVehicle(null);
        resetForm();
        loadVehicles();
        toast.success(editingVehicle ? 'Araç başarıyla güncellendi' : 'Araç başarıyla eklendi');
      })
      .catch(err => toast.error(err.response?.data?.message || err.message));
  };

  const systemStatuses = ['MÜSAİT', 'KİRALI'];
  const manualStatuses = ['BAKIMDA', 'ARIZALI'];

  const activeVehicles = vehicles.filter(v => systemStatuses.includes(v.status));
  const passiveVehicles = vehicles.filter(v => manualStatuses.includes(v.status));
  const displayedVehicles = vehicleTab === 'active' ? activeVehicles : passiveVehicles;

  const columns: Column<any>[] = [
    {
      key: 'index', title: '#', width: '56px',
      render: (_: any, idx: number) => (
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: '28px', height: '28px', borderRadius: '6px',
          background: '#f1f5f9', fontSize: '12px', fontWeight: 600, color: '#94a3b8'
        }}>{idx + 1}</span>
      )
    },
    {
      key: 'plate', title: 'PLAKA', width: '140px',
      render: (v: any) => (
        <span
          onClick={() => setShowInfoModal(v)}
          style={{
            fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, fontSize: '13px',
            color: '#3b82f6', cursor: 'pointer', letterSpacing: '0.04em',
          }}
        >
          {v.plate}
        </span>
      )
    },
    {
      key: 'info', title: 'ARAÇ BİLGİLERİ',
      render: (v: any) => (
        <div>
          <div style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a', lineHeight: 1.3 }}>
            {v.brand} {v.model}
          </div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
            {v.segment || '—'} · {v.fuelType || '—'}
          </div>
        </div>
      )
    },
    {
      key: 'year', title: 'YIL', width: '72px',
      render: (v: any) => (
        <span style={{ color: '#475569', fontSize: '13px', fontWeight: 500 }}>{v.year}</span>
      )
    },
    {
      key: 'status', title: 'DURUM', width: '130px',
      render: (v: any) => {
        const activeMaintenance = v.activeMaintenanceStatuses || [];
        const hasActiveMaintenance = activeMaintenance.length > 0;
        const isUpdating = statusUpdating === v.id;
        return (
          <div style={{ position: 'relative', display: 'inline-block' }}>
            {hasRole('SUPER_ADMIN') ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <span style={{ cursor: isUpdating ? 'wait' : 'pointer', opacity: isUpdating ? 0.7 : 1, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  {hasActiveMaintenance ? activeMaintenance.map((s: string) => (
                    <StatusPill key={s} status={s} />
                  )) : (
                    <StatusPill status={v.status} />
                  )}
                  {isUpdating && <span style={{ fontSize: '12px', animation: 'spin 0.8s linear infinite', display: 'inline-block' }}>⟳</span>}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <div style={{ padding: '4px 12px 6px', fontSize: '11px', color: '#64748b', fontWeight: 600, letterSpacing: '0.04em' }}>MANUEL DURUM</div>
                {manualStatuses.map(s => (
                  <DropdownMenuItem key={s} onClick={() => handleStatusChange(v.id, s, true)}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: s === 'BAKIMDA' ? '#d97706' : '#dc2626', display: 'inline-block' }} />
                    <span style={{ fontWeight: activeMaintenance.includes(s) ? 700 : 400 }}>{STATUS_LABELS[s]}</span>
                    {activeMaintenance.includes(s) && <CheckCircle size={12} style={{ marginLeft: '6px', color: '#64748b' }} />}
                  </DropdownMenuItem>
                ))}
                <div style={{ height: '1px', background: '#e2e8f0', margin: '4px 0' }} />
                <div style={{ padding: '4px 12px 6px', fontSize: '11px', color: '#64748b', fontWeight: 600, letterSpacing: '0.04em' }}>SİSTEM DURUMU (otomatik)</div>
                {systemStatuses.map(s => {
                  const isActive = v.status === s && !hasActiveMaintenance;
                  const canSelect = !hasActiveMaintenance && s === 'MÜSAİT';
                  return (
                    <DropdownMenuItem key={s} disabled={isActive || !canSelect} onClick={canSelect ? () => handleStatusChange(v.id, s) : undefined}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: s === 'MÜSAİT' ? '#059669' : '#dc2626', display: 'inline-block' }} />
                      <span style={{ fontWeight: isActive ? 700 : 400 }}>{STATUS_LABELS[s]}</span>
                      {isActive && <CheckCircle size={12} style={{ marginLeft: '6px', color: '#64748b' }} />}
                      {canSelect && !isActive && <span style={{ marginLeft: '6px', fontSize: '11px', color: '#3b82f6' }}>Dön</span>}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
            ) : (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                {hasActiveMaintenance ? activeMaintenance.map((s: string) => (
                  <StatusPill key={s} status={s} />
                )) : (
                  <StatusPill status={v.status} />
                )}
              </span>
            )}
          </div>
        );
      }
    },
    {
      key: 'actions', title: 'İŞLEMLER', width: '140px',
      render: (v: any) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setShowInfoModal(v)}
            title="Detay"
            style={{
              width: '32px', height: '32px', borderRadius: '6px',
              border: '1px solid #e2e8f0', background: '#ffffff',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              color: '#64748b', cursor: 'pointer', transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#3b82f6'; e.currentTarget.style.borderColor = '#bfdbfe'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.color = '#64748b'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
          >
            <Info size={15} />
          </button>
          {hasRole('SUPER_ADMIN') && (
            <>
          <button
            onClick={() => {
              setEditingVehicle(v);
              setForm({
                plate: v.plate || '', brand: v.brand || '', model: v.model || '',
                vehicleType: v.vehicleType || 'vip', segment: v.segment || '', fuelType: v.fuelType || '', year: v.year?.toString() || '',
                ownerName: v.ownerName || '',
                driverName: v.driverName || '', isOzmal: v.isOzmal || '',
                km: v.km?.toString() || '', insuranceStartDate: v.insuranceStartDate || '',
                hasCasco: v.hasCasco || '', cascoEndDate: v.cascoEndDate || '', vin: v.vin || ''
              });
              setShowForm(true);
            }}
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
            onClick={() => handleDelete(v.id)}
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

  const tabs = [
    { key: 'active' as const, label: 'Aktif Araçlar', count: activeVehicles.length },
    { key: 'passive' as const, label: 'Pasif Araçlar', count: passiveVehicles.length },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', animation: 'fadeIn 0.3s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: '12px',
            background: 'linear-gradient(135deg, #1e293b, #334155)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#ffffff',
          }}>
            <Car size={22} />
          </div>
          <div>
            <h1 style={{
              margin: 0, fontSize: '22px', fontWeight: 700,
              color: '#0f172a', letterSpacing: '-0.01em',
            }}>
              Araç Yönetimi
            </h1>
            <p style={{ margin: '2px 0 0', fontSize: '13px', color: '#64748b' }}>
              VIP tur araçlarını görüntüleyin ve yönetin
            </p>
          </div>
        </div>
        <button
          onClick={() => { setEditingVehicle(null); resetForm(); setShowForm(true); }}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '10px 20px', borderRadius: '10px',
            background: '#1e293b', color: '#ffffff',
            border: 'none', fontSize: '14px', fontWeight: 600,
            cursor: 'pointer', fontFamily: "'Inter', sans-serif",
            transition: 'all 0.15s ease',
            boxShadow: '0 1px 3px 0 rgba(0,0,0,0.12)',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#0f172a'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = '#1e293b'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.12)'; }}
        >
          <Plus size={18} />
          <span>Yeni Araç Ekle</span>
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', borderBottom: '1px solid #e2e8f0', paddingBottom: '0' }}>
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setVehicleTab(tab.key)}
            style={{
              padding: '10px 16px', border: 'none',
              borderBottom: `2px solid ${vehicleTab === tab.key ? '#1e293b' : 'transparent'}`,
              background: 'transparent', cursor: 'pointer',
              fontSize: '13px', fontWeight: vehicleTab === tab.key ? 600 : 400,
              color: vehicleTab === tab.key ? '#0f172a' : '#64748b',
              transition: 'all 0.15s ease',
              display: 'flex', alignItems: 'center', gap: '8px',
              marginBottom: '-1px', fontFamily: "'Inter', sans-serif",
            }}
          >
            {tab.label}
            <span style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              minWidth: '20px', height: '20px', borderRadius: '10px',
              background: vehicleTab === tab.key ? '#1e293b' : '#f1f5f9',
              color: vehicleTab === tab.key ? '#ffffff' : '#64748b',
              fontSize: '11px', fontWeight: 600, padding: '0 6px',
            }}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Vehicle Table */}
      <Card padding="sm" noPadding>
        <Table
          columns={columns}
          data={displayedVehicles}
          loading={loading}
          emptyText={vehicleTab === 'active' ? 'Aktif araç bulunamadı' : 'Pasif araç bulunamadı'}
        />
      </Card>

      {/* Add/Edit Vehicle Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingVehicle(null); resetForm(); }}
        title={editingVehicle ? 'Araç Düzenle' : 'Yeni Araç Ekle'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => { setShowForm(false); setEditingVehicle(null); resetForm(); }}>İptal</Button>
            <Button variant="primary" onClick={handleSubmit}>{editingVehicle ? 'Güncelle' : 'Kaydet'}</Button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <Input
            label="Plaka *"
            value={form.plate}
            onChange={(e) => setForm({ ...form, plate: formatPlate(e.target.value) })}
            placeholder="Örn: 34 ABC 123"
            maxLength={11}
          />
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500, color: '#475569' }}>Marka *</label>
            <select
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value, model: '' })}
              style={{
                width: '100%', padding: '8px 14px',
                border: '1px solid #e2e8f0', borderRadius: '8px',
                fontSize: '14px', fontFamily: "'Inter', sans-serif",
                color: '#0f172a', backgroundColor: '#ffffff',
                outline: 'none', boxSizing: 'border-box',
              }}
            >
              <option value="">Seçiniz</option>
              {carBrandsList.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500, color: '#475569' }}>Model *</label>
            <select
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              disabled={!form.brand}
              style={{
                width: '100%', padding: '8px 14px',
                border: '1px solid #e2e8f0', borderRadius: '8px',
                fontSize: '14px', fontFamily: "'Inter', sans-serif",
                color: '#0f172a', backgroundColor: '#ffffff',
                outline: 'none', boxSizing: 'border-box',
              }}
            >
              <option value="">Seçiniz</option>
              {form.brand && carBrands[form.brand]?.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500, color: '#475569' }}>Araç Tipi *</label>
            <select
              value={form.vehicleType}
              onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
              style={{
                width: '100%', padding: '8px 14px',
                border: '1px solid #e2e8f0', borderRadius: '8px',
                fontSize: '14px', fontFamily: "'Inter', sans-serif",
                color: '#0f172a', backgroundColor: '#ffffff',
                outline: 'none', boxSizing: 'border-box',
              }}
            >
              <option value="vip">VIP Tur</option>
              <option value="rental">Rent A Car</option>
            </select>
          </div>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500, color: '#475569' }}>Segment *</label>
            <select
              value={form.segment}
              onChange={(e) => setForm({ ...form, segment: e.target.value })}
              style={{
                width: '100%', padding: '8px 14px',
                border: '1px solid #e2e8f0', borderRadius: '8px',
                fontSize: '14px', fontFamily: "'Inter', sans-serif",
                color: '#0f172a', backgroundColor: '#ffffff',
                outline: 'none', boxSizing: 'border-box',
              }}
            >
              <option value="">Seçiniz</option>
              <option value="EKONOMİ">Ekonomik</option>
              <option value="ORTA">Orta</option>
              <option value="PREMIUM">Lüks</option>
              <option value="VIP">VIP</option>
            </select>
          </div>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500, color: '#475569' }}>Yakıt Tipi *</label>
            <select
              value={form.fuelType}
              onChange={(e) => setForm({ ...form, fuelType: e.target.value })}
              style={{
                width: '100%', padding: '8px 14px',
                border: '1px solid #e2e8f0', borderRadius: '8px',
                fontSize: '14px', fontFamily: "'Inter', sans-serif",
                color: '#0f172a', backgroundColor: '#ffffff',
                outline: 'none', boxSizing: 'border-box',
              }}
            >
              <option value="">Seçiniz</option>
              <option value="BENZİN">Benzin</option>
              <option value="DİZEL">Dizel</option>
              <option value="LPG">LPG</option>
              <option value="HYBRID">Hibrit</option>
              <option value="ELEKTRİK">Elektrik</option>
            </select>
          </div>
          <Input
            label="Yıl *"
            type="number"
            value={form.year}
            onChange={(e) => setForm({ ...form, year: e.target.value })}
            placeholder="2024"
          />
          <Input
            label="Km *"
            value={form.km}
            onChange={(e) => setForm({ ...form, km: formatKm(e.target.value) })}
            placeholder="0"
          />
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500, color: '#475569' }}>Özmal mı? *</label>
            <select
              value={form.isOzmal}
              onChange={(e) => setForm({ ...form, isOzmal: e.target.value })}
              style={{
                width: '100%', padding: '8px 14px',
                border: '1px solid #e2e8f0', borderRadius: '8px',
                fontSize: '14px', fontFamily: "'Inter', sans-serif",
                color: '#0f172a', backgroundColor: '#ffffff',
                outline: 'none', boxSizing: 'border-box',
              }}
            >
              <option value="">Seçiniz</option>
              <option value="yes">Evet</option>
              <option value="no">Hayır</option>
            </select>
          </div>
          {form.isOzmal !== 'yes' && form.isOzmal !== '' && (
            <Input
              label="Sahibi"
              value={form.ownerName}
              onChange={(e) => setForm({ ...form, ownerName: e.target.value.toUpperCase() })}
              placeholder="Araç sahibi adı"
            />
          )}
          {form.isOzmal === 'yes' && (
            <Input
              label="Sigorta Bitiş Tarihi"
              type="date"
              value={form.insuranceStartDate}
              onChange={(e) => setForm({ ...form, insuranceStartDate: e.target.value })}
            />
          )}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500, color: '#475569' }}>Kasko var mı?</label>
            <select
              value={form.hasCasco}
              onChange={(e) => setForm({ ...form, hasCasco: e.target.value })}
              style={{
                width: '100%', padding: '8px 14px',
                border: '1px solid #e2e8f0', borderRadius: '8px',
                fontSize: '14px', fontFamily: "'Inter', sans-serif",
                color: '#0f172a', backgroundColor: '#ffffff',
                outline: 'none', boxSizing: 'border-box',
              }}
            >
              <option value="">Seçiniz</option>
              <option value="yes">Evet</option>
              <option value="no">Hayır</option>
            </select>
          </div>
          {form.hasCasco === 'yes' && (
            <Input
              label="Kasko Bitiş Tarihi"
              type="date"
              value={form.cascoEndDate}
              onChange={(e) => setForm({ ...form, cascoEndDate: e.target.value })}
            />
          )}
        </div>
        <div style={{ marginTop: '16px' }}>
          <Input
            label="Şasi No (VIN)"
            value={form.vin}
            onChange={(e) => setForm({ ...form, vin: formatVin(e.target.value) })}
            placeholder="17 haneli şasi numarası. I, O, Q hariç, büyük harf + rakam"
            maxLength={17}
          />
        </div>
      </Modal>

      {/* Vehicle Info Modal */}
      <Modal
        isOpen={!!showInfoModal}
        onClose={() => setShowInfoModal(null)}
        title={`Araç Detayları — ${showInfoModal?.plate || ''}`}
        size="lg"
      >
        {showInfoModal && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              {[
                { label: 'DURUM', value: <StatusPill status={showInfoModal.status} /> },
                { label: 'MARKA', value: <span style={{ fontWeight: 600 }}>{showInfoModal.brand}</span> },
                { label: 'MODEL', value: <span style={{ fontWeight: 600 }}>{showInfoModal.model}</span> },
                { label: 'YIL', value: showInfoModal.year },
                { label: 'SEGMENT', value: showInfoModal.segment },
                { label: 'YAKIT', value: showInfoModal.fuelType },
                { label: 'KM', value: `${formatKm(showInfoModal.km?.toString() || '0')} km` },
                { label: 'ŞASİ NO (VIN)', value: <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{showInfoModal.vin || '—'}</span> },
                { label: 'ÖZMAL', value: showInfoModal.isOzmal === 'yes' ? 'Evet' : 'Hayır' },
                ...(showInfoModal.isOzmal === 'yes'
                  ? []
                  : [{ label: 'SAHİP', value: showInfoModal.ownerName || '—' }]
                ),
                { label: 'ŞOFÖR', value: showInfoModal.driverName || '—' },
                { label: 'SİGORTA BİTİŞ', value: <>{formatDateDDMMYYYY(showInfoModal.insuranceStartDate || '')}{remainingDaysBadge(showInfoModal.insuranceStartDate || '')}</> },
                { label: 'KASKO', value: showInfoModal.hasCasco === 'yes' ? 'Var' : showInfoModal.hasCasco === 'no' ? 'Yok' : '—' },
                ...(showInfoModal.isOzmal === 'yes' && showInfoModal.hasCasco === 'yes'
                  ? [{ label: 'KASKO BİTİŞ', value: <>{formatDateDDMMYYYY(showInfoModal.cascoEndDate || '')}{remainingDaysBadge(showInfoModal.cascoEndDate || '')}</> }]
                  : []
                ),
              ].map((item, i) => (
                <div key={i}>
                  <p style={{ margin: 0, fontSize: '11px', color: '#64748b', fontWeight: 600, letterSpacing: '0.04em' }}>{item.label}</p>
                  <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#0f172a' }}>{item.value}</p>
                </div>
              ))}
            </div>

            {showInfoModal.statusNote && (
              <div style={{
                marginTop: '8px', padding: '14px',
                background: '#fff7ed', borderRadius: '8px',
                border: '1px solid #fed7aa',
              }}>
                <strong style={{ fontSize: '12px', color: '#d97706', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <AlertTriangle size={14} /> Durum Açıklaması
                </strong>
                <p style={{ margin: '6px 0 0', fontSize: '14px', color: '#0f172a', whiteSpace: 'pre-wrap' }}>
                  {showInfoModal.statusNote}
                </p>
              </div>
            )}

            <div style={{ marginTop: '16px' }}>
              <h4 style={{ margin: '0 0 12px', fontSize: '15px', fontWeight: 600, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Wrench size={16} /> Araç Bakım & Arıza Geçmişi
              </h4>
              {logsLoading ? (
                <p style={{ color: '#64748b', fontSize: '13px' }}>Yükleniyor...</p>
              ) : maintenanceLogs.length === 0 ? (
                <p style={{ color: '#94a3b8', fontSize: '13px', fontStyle: 'italic' }}>
                  Bu araca ait geçmiş kayıt bulunmamaktadır.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {maintenanceLogs.map((log: any) => (
                    <div key={log.id} style={{
                      padding: '14px', borderRadius: '8px',
                      background: '#f8fafc', border: '1px solid #e2e8f0',
                      borderLeft: '3px solid',
                      borderLeftColor: log.statusType === 'BAKIMDA' ? '#d97706' : '#dc2626',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span style={{
                            display: 'inline-flex', alignItems: 'center', gap: '4px',
                            padding: '2px 10px', borderRadius: '10px',
                            fontSize: '11px', fontWeight: 600,
                            background: log.statusType === 'BAKIMDA' ? '#fff7ed' : '#fef2f2',
                            color: log.statusType === 'BAKIMDA' ? '#d97706' : '#dc2626',
                          }}>
                            {log.statusType === 'BAKIMDA' ? <Wrench size={11} /> : <AlertTriangle size={11} />}
                            {log.statusType === 'BAKIMDA' ? 'Bakım' : 'Arıza'}
                          </span>
                          {log.completed && (
                            <span style={{
                              display: 'inline-flex', alignItems: 'center', gap: '4px',
                              padding: '2px 10px', borderRadius: '10px',
                              fontSize: '11px', fontWeight: 600,
                              background: '#ecfdf5', color: '#059669',
                            }}>
                              <CheckCircle size={11} /> Tamamlandı
                            </span>
                          )}
                          <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                            {new Date(log.completedAt || log.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        {!log.completed && (
                          <button
                            onClick={() => handleCompleteLog(log.id)}
                            style={{
                              background: '#ecfdf5', border: '1px solid #a7f3d0',
                              borderRadius: '6px', padding: '4px 12px',
                              cursor: 'pointer', fontSize: '12px', fontWeight: 600,
                              color: '#059669', whiteSpace: 'nowrap',
                              display: 'flex', alignItems: 'center', gap: '4px',
                              fontFamily: "'Inter', sans-serif", transition: 'all 0.15s ease',
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = '#d1fae5'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = '#ecfdf5'; }}
                          >
                            <CheckCircle size={13} /> Tamamla
                          </button>
                        )}
                      </div>
                      <p style={{ margin: '6px 0', fontSize: '13px', color: '#0f172a', whiteSpace: 'pre-wrap' }}>
                        {log.description}
                      </p>
                      <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#64748b' }}>
                        {log.estimatedReturnDate && (
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Calendar size={12} /> Dönüş: {new Date(log.estimatedReturnDate).toLocaleDateString('tr-TR')}
                          </span>
                        )}
                        {log.cost && (
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span>₺</span> Maliyet: {Number(log.cost).toLocaleString('tr-TR')} ₺
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Status Change Detail Modal */}
      <Modal
        isOpen={statusNoteModal.show}
        onClose={() => setStatusNoteModal({ show: false, vehicleId: 0, newStatus: '', description: '', estimatedReturnDate: '', cost: '' })}
        title={`${statusNoteModal.newStatus === 'BAKIMDA' ? 'Bakım' : 'Arıza'} Kaydı`}
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setStatusNoteModal({ show: false, vehicleId: 0, newStatus: '', description: '', estimatedReturnDate: '', cost: '' })}>İptal</Button>
            <Button variant="primary" onClick={confirmStatusNote}>Kaydet</Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500, color: '#475569' }}>
              Açıklama / Not <span style={{ color: '#dc2626' }}>*</span>
            </label>
            <textarea
              value={statusNoteModal.description}
              onChange={(e) => setStatusNoteModal({ ...statusNoteModal, description: e.target.value })}
              placeholder={statusNoteModal.newStatus === 'BAKIMDA'
                ? 'Örn: Periyodik bakım, yağ değişimi, lastik değişimi...'
                : 'Örn: Motor arızası, fren sorunu, elektrik aksamı...'
              }
              rows={3}
              style={{
                width: '100%', padding: '8px 14px',
                border: '1px solid #e2e8f0', borderRadius: '8px',
                fontSize: '14px', fontFamily: "'Inter', sans-serif",
                color: '#0f172a', backgroundColor: '#ffffff',
                outline: 'none', boxSizing: 'border-box', resize: 'vertical',
                lineHeight: 1.6
              }}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500, color: '#475569' }}>Tahmini Dönüş Tarihi</label>
              <input
                type="date"
                value={statusNoteModal.estimatedReturnDate}
                onChange={(e) => setStatusNoteModal({ ...statusNoteModal, estimatedReturnDate: e.target.value })}
                style={{
                  width: '100%', padding: '8px 14px', boxSizing: 'border-box',
                  border: '1px solid #e2e8f0', borderRadius: '8px',
                  fontSize: '14px', fontFamily: "'Inter', sans-serif",
                  color: '#0f172a', backgroundColor: '#ffffff', outline: 'none',
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500, color: '#475569' }}>Tahmini Maliyet (₺)</label>
              <input
                type="text"
                value={statusNoteModal.cost}
                onChange={(e) => setStatusNoteModal({ ...statusNoteModal, cost: formatNumberInput(e.target.value) })}
                placeholder="0"
                style={{
                  width: '100%', padding: '8px 14px', boxSizing: 'border-box',
                  border: '1px solid #e2e8f0', borderRadius: '8px',
                  fontSize: '14px', fontFamily: "'Inter', sans-serif",
                  color: '#0f172a', backgroundColor: '#ffffff', outline: 'none',
                }}
              />
            </div>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteConfirm.show}
        onClose={() => setDeleteConfirm({ show: false, id: null })}
        title="Araç Sil"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteConfirm({ show: false, id: null })}>İptal</Button>
            <Button variant="danger" onClick={confirmDelete}>Sil</Button>
          </>
        }
      >
        <p style={{ margin: 0, fontSize: '14px', color: '#475569' }}>
          Bu aracı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
        </p>
      </Modal>
    </div>
  );
}

export default VehiclesPage;
