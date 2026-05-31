import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import { theme } from '../theme';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import PhoneInput from '../components/ui/PhoneInput';
import Modal from '../components/ui/Modal';
import Table, { Column } from '../components/ui/Table';
import Card from '../components/ui/Card';
import StatusBadge from '../components/ui/StatusBadge';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '../components/ui/DropdownMenu';
import { InfoIcon } from 'lucide-react';
import { toast } from 'sonner';
import { countries } from '../constants/countries';

const STATUS_COLORS: Record<string, string> = {
  'MÜSAİT': 'success',
  'KİRALI': 'danger',
  'BAKIMDA': 'warning',
  'ARIZALI': 'danger',
};

const STATUS_LABELS: Record<string, string> = {
  'MÜSAİT': 'Müsait',
  'KİRALI': 'Kirada',
  'BAKIMDA': 'Bakımda',
  'ARIZALI': 'Arızalı',
};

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

const systemStatuses = ['MÜSAİT', 'KİRALI'];
const manualStatuses = ['BAKIMDA', 'ARIZALI'];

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
  return [/^\d{2} [A-Z]{1} \d{4}$/, /^\d{2} [A-Z]{2} \d{4}$/, /^\d{2} [A-Z]{2} \d{3}$/, /^\d{2} [A-Z]{3} \d{2}$/]
    .some(p => p.test(plate));
}

function sanitizeEmail(value: string): string {
  const trChars: Record<string, string> = {
    'ç': 'c', 'Ç': 'c', 'ğ': 'g', 'Ğ': 'g', 'ı': 'i', 'İ': 'i',
    'ö': 'o', 'Ö': 'o', 'ş': 's', 'Ş': 's', 'ü': 'u', 'Ü': 'u'
  };
  return value.replace(/[çÇğĞıİöÖşŞüÜ]/g, ch => trChars[ch] || ch);
}

function formatTRY(value: number): string {
  if (!value && value !== 0) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function formatEmail(value: string): string {
  const sanitized = sanitizeEmail(value);
  return sanitized.replace(/[^a-zA-Z0-9@._-]/g, '').toLowerCase();
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && /^[a-zA-Z0-9@._-]+$/.test(value);
}

function RentalsPage() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'vehicles' | 'rentals' | 'all'>(
    location.pathname === '/rentals/active' ? 'rentals' : 'vehicles'
  );
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [rentals, setRentals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingRental, setEditingRental] = useState<any>(null);
  const [expandedCustomer, setExpandedCustomer] = useState<number | null>(null);
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [showEditVehicleForm, setShowEditVehicleForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<any>(null);
  const [confirm, setConfirm] = useState<{ show: boolean; title: string; message: string; variant?: 'primary' | 'danger' | 'outline'; onConfirm: () => void }>({ show: false, title: '', message: '', onConfirm: () => {} });

  const [guests, setGuests] = useState<any[]>([]);
  const [emailWarning, setEmailWarning] = useState('');
  const [reservationConfirm, setReservationConfirm] = useState(false);
  const [phoneDuplicateConfirm, setPhoneDuplicateConfirm] = useState<{
    show: boolean; guestName: string; guestPhone: string; onConfirm: () => void;
  }>({ show: false, guestName: '', guestPhone: '', onConfirm: () => {} });
  const [form, setForm] = useState({
    customerName: '', idNumber: '', idType: 'tc', phone: '', email: '', country: '',
    vehicleId: '', startDate: '', endDate: '', dailyPrice: '', totalPrice: '',
    status: 'AKTİF', notes: ''
  });
  const [showGuestForm, setShowGuestForm] = useState(false);
  const [guestForm, setGuestForm] = useState({
    name: '', phone: '', email: '', idType: 'tc', passportNo: '', country: '', notes: ''
  });
  const [vehicleForm, setVehicleForm] = useState({
    plate: '', brand: '', model: '', year: '', fuelType: 'BENZİN',
    segment: 'EKONOMİ', isOzmal: 'no', status: 'MÜSAİT', km: '', vin: '',
    ownerName: '', insuranceStartDate: ''
  });

  const [showInfoModal, setShowInfoModal] = useState<any>(null);
  const [maintenanceLogs, setMaintenanceLogs] = useState<any[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState<number | null>(null);
  const [statusNoteModal, setStatusNoteModal] = useState<{
    show: boolean; vehicleId: number; newStatus: string; description: string; estimatedReturnDate: string; cost: string;
  }>({ show: false, vehicleId: 0, newStatus: '', description: '', estimatedReturnDate: '', cost: '' });

  const loadData = () => {
    Promise.all([api.get('/vehicles?type=rental'), api.get('/rentals'), api.get('/guests')])
      .then(([vRes, rRes, gRes]) => {
        setVehicles(Array.isArray(vRes.data) ? vRes.data : vRes.data?.data || []);
        setRentals(Array.isArray(rRes.data) ? rRes.data : rRes.data?.data || []);
        setGuests(Array.isArray(gRes.data) ? gRes.data : gRes.data?.data || []);
        setLoading(false);
      }).catch(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, []);
  useEffect(() => {
    setActiveTab(location.pathname === '/rentals/active' ? 'rentals' : 'vehicles');
  }, [location.pathname]);

  useEffect(() => {
    if (showInfoModal) {
      setLogsLoading(true);
      api.get(`/maintenance-logs?vehicleId=${showInfoModal.id}`)
        .then(res => setMaintenanceLogs(Array.isArray(res.data) ? res.data : res.data?.data || []))
        .catch(() => setMaintenanceLogs([]))
        .finally(() => setLogsLoading(false));
    }
  }, [showInfoModal]);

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
          loadData();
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
        loadData();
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
        loadData();
        toast.success(`${STATUS_LABELS[newStatus] || newStatus} kaydı oluşturuldu`);
      })
      .catch(() => toast.error('Kayıt oluşturulamadı!'))
      .finally(() => setStatusUpdating(null));
    setStatusNoteModal({ show: false, vehicleId: 0, newStatus: '', description: '', estimatedReturnDate: '', cost: '' });
  };

  const handleCompleteLog = (logId: number) => {
    api.put(`/maintenance-logs/${logId}/complete`)
      .then(() => {
        setMaintenanceLogs(prev =>
          prev.map(l => l.id === logId ? { ...l, completed: true, completedAt: new Date().toISOString() } : l)
        );
        loadData();
        toast.success('Kayıt kapatıldı');
      })
      .catch(() => toast.error('Kayıt kapatılamadı!'));
  };

  const handleAddVehicle = () => {
    if (!vehicleForm.plate || !vehicleForm.brand || !vehicleForm.model || !vehicleForm.year) {
      toast.warning('Lütfen tüm zorunlu araç alanlarını doldurun!');
      return;
    }
    const yearNum = parseInt(vehicleForm.year);
    if (!/^\d{4}$/.test(vehicleForm.year) || yearNum < 1900 || yearNum > 2099) {
      toast.warning('Yıl 4 haneli olmalıdır (örn: 2024)');
      return;
    }
    const formattedPlate = formatPlate(vehicleForm.plate);
    if (!isValidPlate(formattedPlate)) {
      toast.warning('Geçersiz plaka formatı! Örn: 34 AB 123, 06 ABC 12');
      return;
    }
    const duplicate = vehicles.find(v => v.plate === formattedPlate);
    if (duplicate) {
      toast.warning('Bu plaka ile kayıtlı bir araç zaten mevcut!');
      return;
    }
    api.post('/vehicles', {
      ...vehicleForm,
      plate: formattedPlate,
      vehicleType: 'rental',
      year: yearNum,
      isOzmal: vehicleForm.isOzmal === 'yes'
    }).then(() => {
      setShowVehicleForm(false);
      setVehicleForm({ plate: '', brand: '', model: '', year: '', fuelType: 'BENZİN', segment: 'EKONOMİ', isOzmal: 'no', status: 'MÜSAİT', km: '', vin: '', ownerName: '', insuranceStartDate: '' });
      loadData();
    });
  };

  const handleEditVehicle = () => {
    if (!editingVehicle) return;
    if (!editingVehicle.plate || !editingVehicle.brand || !editingVehicle.model || !editingVehicle.year) {
      toast.warning('Lütfen tüm zorunlu alanları doldurun!');
      return;
    }
    const yearStr = editingVehicle.year?.toString() || '';
    if (!/^\d{4}$/.test(yearStr) || parseInt(yearStr) < 1900 || parseInt(yearStr) > 2099) {
      toast.warning('Yıl 4 haneli olmalıdır (örn: 2024)');
      return;
    }
    const formattedPlate = formatPlate(editingVehicle.plate);
    if (!isValidPlate(formattedPlate)) {
      toast.warning('Geçersiz plaka formatı! Örn: 34 AB 123, 06 ABC 12');
      return;
    }
    api.put(`/vehicles/${editingVehicle.id}`, {
      plate: formattedPlate,
      brand: editingVehicle.brand,
      model: editingVehicle.model,
      year: Number(yearStr),
      segment: editingVehicle.segment,
      fuelType: editingVehicle.fuelType,
      km: Number(editingVehicle.km?.toString().replace(/\D/g, '')) || 0,
      isOzmal: editingVehicle.isOzmal || '',
      ownerName: editingVehicle.ownerName || '',
      vin: editingVehicle.vin || '',
      insuranceStartDate: editingVehicle.insuranceStartDate || '',
      vehicleType: 'rental'
    }).then(() => {
      setShowEditVehicleForm(false);
      setEditingVehicle(null);
      loadData();
      toast.success('Araç güncellendi');
    }).catch(err => toast.error(err.response?.data?.message || err.message));
  };

  const handleDeleteVehicle = (id: number) => {
    setConfirm({
      show: true, title: 'Aracı Sil', message: 'Bu aracı silmek istediğinize emin misiniz?',
      variant: 'danger', onConfirm: () => {
        setConfirm(c => ({ ...c, show: false }));
        api.delete(`/vehicles/${id}`).then(() => {
          loadData();
          toast.success('Araç silindi');
        });
      }
    });
  };

  const handleGuestSelect = (guestId: string) => {
    if (!guestId) return;
    const guest = guests.find((g: any) => g.id === Number(guestId));
    if (!guest) return;
    setForm(f => ({
      ...f,
      customerName: guest.name,
      idNumber: guest.passportNo || '',
      idType: (guest as any).idType || 'tc',
      phone: guest.phone || '',
      email: guest.email || '',
      country: guest.country || '',
    }));
  };

  const hasTurkishChars = (v: string) => /[çÇğĞıİöÖşŞüÜ]/.test(v);

  const submitGuest = (forcePhoneDuplicate = false) => {
    const body: any = {
      name: guestForm.name,
      phone: guestForm.phone,
      email: guestForm.email,
      idType: guestForm.idType,
      passportNo: guestForm.passportNo,
      country: guestForm.country,
      notes: guestForm.notes
    };
    if (forcePhoneDuplicate) body.forcePhoneDuplicate = true;
    api.post('/guests', body).then((res) => {
      const newGuest = res.data?.data || res.data;
      setShowGuestForm(false);
      setGuestForm({ name: '', phone: '', email: '', idType: 'tc', passportNo: '', country: '', notes: '' });
      setForm(f => ({
        ...f,
        customerName: newGuest.name,
        idNumber: newGuest.passportNo || '',
        idType: (newGuest as any).idType || 'tc',
        phone: newGuest.phone || '',
        email: newGuest.email || '',
      }));
      setGuests(prev => [...prev, newGuest]);
      toast.success('Müşteri eklendi');
    }).catch(err => toast.error(err.response?.data?.message || err.message));
  };

  const handleGuestSubmit = () => {
    if (!guestForm.name) {
      toast.warning('Müşteri adı zorunludur!');
      return;
    }
    if (hasTurkishChars(guestForm.email)) {
      toast.warning('E-posta adresinde Türkçe karakter kullanmayınız! (ç,ğ,ı,İ,ö,ş,ü)');
      return;
    }
    if (!guestForm.country) {
      toast.warning('Ülke seçimi zorunludur!');
      return;
    }
    if (guestForm.idType === 'tc' && guestForm.passportNo) {
      if (!/^\d{11}$/.test(guestForm.passportNo)) {
        toast.warning('TC Kimlik No 11 haneli ve sadece rakamlardan oluşmalıdır!');
        return;
      }
      const lastDigit = parseInt(guestForm.passportNo[10]);
      if (lastDigit % 2 !== 0) {
        toast.warning('TC Kimlik numarasının son hanesi çift olmalıdır (0, 2, 4, 6, 8).');
        return;
      }
    }
    if (guestForm.phone) {
      const clean = guestForm.phone.replace(/\D/g, '').replace(/^0/, '90');
      const duplicatePhone = guests.find(g => g.phone.replace(/\D/g, '').replace(/^0/, '90') === clean);
      if (duplicatePhone) {
        setPhoneDuplicateConfirm({
          show: true,
          guestName: duplicatePhone.name,
          guestPhone: duplicatePhone.phone,
          onConfirm: () => {
            setPhoneDuplicateConfirm(c => ({ ...c, show: false }));
            submitGuest(true);
          }
        });
        return;
      }
    }
    if (guestForm.passportNo) {
      const duplicatePassport = guests.find(g => g.passportNo === guestForm.passportNo);
      if (duplicatePassport) {
        toast.warning(guestForm.idType === 'tc' ? 'Bu TC Kimlik numarası başka bir müşteriye kayıtlı!' : 'Bu pasaport numarası başka bir müşteriye kayıtlı!');
        return;
      }
    }
    submitGuest();
  };

  const handleSubmit = () => {
    if (!form.customerName || !form.vehicleId || !form.startDate || !form.endDate) {
      toast.warning('Lütfen tüm zorunlu alanları doldurun!');
      return;
    }
    if (form.idType === 'tc' && form.idNumber) {
      if (!/^\d{11}$/.test(form.idNumber)) {
        toast.warning('TC Kimlik No 11 haneli ve sadece rakamlardan oluşmalıdır!');
        return;
      }
      const lastDigit = parseInt(form.idNumber[10]);
      if (lastDigit % 2 !== 0) {
        toast.warning('TC Kimlik numarasının son hanesi çift olmalıdır (0, 2, 4, 6, 8).');
        return;
      }
    }
    if (form.email && !isValidEmail(form.email)) {
      toast.warning('Geçerli bir e-posta adresi giriniz! (Örn: ornek@mail.com)');
      return;
    }
    if (!form.country) {
      toast.warning('Ülke seçimi zorunludur!');
      return;
    }
    const vehicle = vehicles.find((v: any) => v.id === parseInt(form.vehicleId));
    api.post('/rentals', {
      customerName: form.customerName.toUpperCase(),
      idNumber: form.idNumber.toUpperCase(),
      idType: form.idType,
      phone: form.phone,
      email: form.email.toLowerCase(),
      country: form.country,
      vehicleId: parseInt(form.vehicleId),
      vehiclePlate: vehicle?.plate || '',
      vehicleInfo: `${vehicle?.brand || ''} ${vehicle?.model || ''}`.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      dailyPrice: Number(form.dailyPrice.replace(/\D/g, '')) || 0,
      totalPrice: Number(form.totalPrice.replace(/\D/g, '')) || 0,
      status: form.status,
      notes: form.notes.toUpperCase()
    }).then(() => {
      setShowForm(false);
      setForm({ customerName: '', idNumber: '', idType: 'tc', phone: '', email: '', country: '', vehicleId: '', startDate: '', endDate: '', dailyPrice: '', totalPrice: '', status: 'AKTİF', notes: '' });
      loadData();
    });
   };

  const handleUpdate = () => {
    if (!editingRental) return;
    if (editingRental.idType === 'tc' && editingRental.idNumber) {
      if (!/^\d{11}$/.test(editingRental.idNumber)) {
        toast.warning('TC Kimlik No 11 haneli ve sadece rakamlardan oluşmalıdır!');
        return;
      }
      const lastDigit = parseInt(editingRental.idNumber[10]);
      if (lastDigit % 2 !== 0) {
        toast.warning('TC Kimlik numarasının son hanesi çift olmalıdır (0, 2, 4, 6, 8).');
        return;
      }
    }
    if (editingRental.email && !isValidEmail(editingRental.email)) {
      toast.warning('Geçerli bir e-posta adresi giriniz! (Örn: ornek@mail.com)');
      return;
    }
    api.put(`/rentals/${editingRental.id}`, {
      endDate: editingRental.endDate,
      totalPrice: editingRental.totalPrice,
      phone: editingRental.phone,
      email: editingRental.email,
      idNumber: editingRental.idNumber,
      idType: editingRental.idType,
      notes: editingRental.notes
    })
      .then(() => {
        setShowEditForm(false);
        setEditingRental(null);
        loadData();
      })
      .catch(err => console.error('Güncellenemedi:', err));
  };

  const handleDelete = (id: number) => {
    setConfirm({
      show: true, title: 'Kiralamayı Sil', message: 'Bu kiralamayı silmek istediğinize emin misiniz?',
      variant: 'danger', onConfirm: () => {
        setConfirm(c => ({ ...c, show: false }));
        api.delete(`/rentals/${id}`).then(() => loadData());
      }
    });
  };

  const handleComplete = (id: number) => {
    setConfirm({
      show: true, title: 'Kiralamayı Tamamla', message: 'Bu kiralamayı tamamlamak istediğinize emin misiniz?',
      onConfirm: () => {
        setConfirm(c => ({ ...c, show: false }));
        api.put(`/rentals/${id}`, { status: 'TAMAMLANAN' }).then(() => loadData());
      }
    });
  };

  const vehicleColumns: Column<any>[] = [
    { key: 'index', title: '#', width: '60px',
      render: (_, idx: number) => (
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: '32px', height: '32px', borderRadius: theme.borderRadius.sm,
          background: theme.colors.surface, fontSize: theme.typography.xs, fontWeight: 600, color: theme.colors.textLight
        }}>{idx + 1}</span>
      )
    },
      { key: 'plate', title: 'Plaka',
        render: (v: any) => (
          <span style={{
            fontFamily: theme.typography.fontFamilyMono, fontWeight: 600,
            color: theme.colors.primary, letterSpacing: '1px',
          }}>{v.plate}</span>
        )
      },
    { key: 'info', title: 'Araç Bilgileri',
      render: (v: any) => (
        <div>
          <div style={{ fontWeight: 600, color: theme.colors.textPrimary }}>{v.brand} {v.model}</div>
          <div style={{ fontSize: theme.typography.xs, color: theme.colors.textLight }}>{v.segment} • {v.fuelType}</div>
        </div>
      )
    },
    { key: 'status', title: 'Durum',
      render: (v: any) => {
        const activeMaintenance = v.activeMaintenanceStatuses || [];
        const hasActiveMaintenance = activeMaintenance.length > 0;
        const isUpdating = statusUpdating === v.id;
        return (
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <span style={{ cursor: isUpdating ? 'wait' : 'pointer', opacity: isUpdating ? 0.7 : 1, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  {hasActiveMaintenance ? activeMaintenance.map((s: string) => (
                    <StatusBadge key={s} status={(STATUS_COLORS[s] || 'default') as any} text={STATUS_LABELS[s] || s} size="sm" />
                  )) : (
                    <StatusBadge status={(STATUS_COLORS[v.status] || 'default') as any} text={STATUS_LABELS[v.status] || v.status} size="sm" />
                  )}
                  {isUpdating && <span style={{ fontSize: '12px', animation: 'spin 0.8s linear infinite', display: 'inline-block' }}>⟳</span>}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <div style={{ padding: '4px 12px 6px', fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 600, letterSpacing: '0.5px' }}>
                  MANUEL DURUM
                </div>
                {manualStatuses.map(s => (
                  <DropdownMenuItem key={s} onClick={() => handleStatusChange(v.id, s, true)}>
                    <span style={{
                      width: '8px', height: '8px', borderRadius: '50%',
                      background: s === 'BAKIMDA' ? theme.colors.warning : theme.colors.danger,
                      display: 'inline-block',
                    }} />
                    <span style={{ fontWeight: activeMaintenance.includes(s) ? 700 : 400 }}>{STATUS_LABELS[s]}</span>
                    {activeMaintenance.includes(s) && <span style={{ marginLeft: '6px', fontSize: theme.typography.xs, color: theme.colors.textLight }}>✓</span>}
                  </DropdownMenuItem>
                ))}
                <div style={{ height: '1px', background: theme.colors.border, margin: '4px 0' }} />
                <div style={{ padding: '4px 12px 6px', fontSize: theme.typography.xs, color: theme.colors.textLight, fontWeight: 600, letterSpacing: '0.5px' }}>
                  SİSTEM DURUMU (otomatik)
                </div>
                {systemStatuses.map(s => {
                  const isActive = v.status === s && !hasActiveMaintenance;
                  const canSelect = !hasActiveMaintenance && s === 'MÜSAİT';
                  return (
                    <DropdownMenuItem
                      key={s}
                      disabled={isActive || !canSelect}
                      onClick={canSelect ? () => handleStatusChange(v.id, s) : undefined}
                    >
                      <span style={{
                        width: '8px', height: '8px', borderRadius: '50%',
                        background: s === 'MÜSAİT' ? theme.colors.success : theme.colors.danger,
                        display: 'inline-block',
                      }} />
                      <span style={{ fontWeight: isActive ? 700 : 400 }}>{STATUS_LABELS[s]}</span>
                      {isActive && <span style={{ marginLeft: '6px', fontSize: theme.typography.xs, color: theme.colors.textLight }}>✓</span>}
                      {canSelect && !isActive && <span style={{ marginLeft: '6px', fontSize: theme.typography.xs, color: theme.colors.primary }}>Dön</span>}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      }
    },
    { key: 'actions', title: 'İşlemler', width: '240px',
      render: (v: any) => (
        <div style={{ display: 'flex', gap: theme.spacing.xs }}>
          <Button variant="outline" size="icon" onClick={() => setShowInfoModal(v)} title="Detay">
            <InfoIcon size={16} />
          </Button>
          <Button variant="outline" size="icon" onClick={() => {
            setEditingVehicle({ ...v });
            setShowEditVehicleForm(true);
          }} title="Düzenle">
            ✏️
          </Button>
          <Button variant="outline" size="icon" onClick={() => handleDeleteVehicle(v.id)} title="Sil">
            🗑️
          </Button>
          {v.status === 'MÜSAİT' && (!v.activeMaintenanceStatuses || v.activeMaintenanceStatuses.length === 0) && (
            <Button variant="primary" size="sm" onClick={() => {
              setForm({ ...form, vehicleId: v.id.toString(), status: 'AKTİF' });
              setShowForm(true);
            }}>Kirala</Button>
          )}
          {(v.status === 'KİRALI' || manualStatuses.includes(v.status)) && (
            <StatusBadge
              status={(v.status === 'KİRALI' ? 'danger' : STATUS_COLORS[v.status] || 'warning') as any}
              text={STATUS_LABELS[v.status] || v.status}
              size="sm"
            />
          )}
        </div>
      )
    },
  ];

  const rentalColumns: Column<any>[] = [
    { key: 'index', title: '#', width: '60px',
      render: (_, idx: number) => (
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: '32px', height: '32px', borderRadius: theme.borderRadius.sm,
          background: theme.colors.surface, fontSize: theme.typography.xs, fontWeight: 600, color: theme.colors.textLight
        }}>{idx + 1}</span>
      )
    },
    { key: 'customer', title: 'Müşteri',
      render: (r: any) => (
        <div>
          <div
            onClick={() => setExpandedCustomer(expandedCustomer === r.id ? null : r.id)}
            style={{ fontWeight: 600, color: theme.colors.primary, cursor: 'pointer', userSelect: 'none' }}
          >
            {r.customerName} {expandedCustomer === r.id ? '▲' : '▼'}
          </div>
          {expandedCustomer === r.id && (
            <div style={{
              marginTop: theme.spacing.xs, padding: theme.spacing.sm,
              background: theme.colors.surface, borderRadius: theme.borderRadius.sm,
              fontSize: theme.typography.xs, lineHeight: 1.6
            }}>
              {r.phone && <div>📞 {(r.phone || '').replace(/\D/g, '').replace(/^(\d{2})(\d{3})(\d{3})(\d{2})(\d{2})$/, '+$1 $2 $3 $4 $5') || r.phone}</div>}
              {r.email && <div>✉️ {r.email}</div>}
              {r.idNumber && <div>🪪 {r.idNumber}</div>}
              {r.notes && <div>📝 {r.notes}</div>}
            </div>
          )}
        </div>
      )
    },
    { key: 'vehicle', title: 'Araç', render: (r: any) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm }}>
        <span style={{
          fontFamily: theme.typography.fontFamilyMono, fontWeight: 600,
          color: theme.colors.primary, letterSpacing: '0.5px', fontSize: theme.typography.small
        }}>{r.vehiclePlate}</span>
        <span style={{ fontSize: theme.typography.small, color: theme.colors.textLight }}>{r.vehicleInfo}</span>
      </div>
    )},
    { key: 'dates', title: 'Tarihler',
      render: (r: any) => (
        <div style={{ fontSize: theme.typography.small }}>
          <div>{r.startDate} → {r.endDate}</div>
        </div>
      )
    },
    { key: 'price', title: 'Ücret',
      render: (r: any) => <span style={{ fontWeight: 600, color: theme.colors.success }}>{formatTRY(r.totalPrice)} ₺</span>
    },
    { key: 'status', title: 'Durum',
      render: (r: any) => (
        <StatusBadge status={r.status === 'AKTİF' ? 'success' : r.status === 'BEKLEMEDE' ? 'warning' : 'danger'} text={r.status} size="sm" />
      )
    },
    { key: 'actions', title: 'İşlemler', width: '140px',
      render: (r: any) => (
        <div style={{ display: 'flex', gap: theme.spacing.xs }}>
          {r.status === 'AKTİF' ? (
            <Button variant="outline" size="sm" onClick={() => handleComplete(r.id)}>Kapat</Button>
          ) : r.status === 'BEKLEMEDE' ? (
            <Button variant="ghost" size="sm" onClick={() => handleDelete(r.id)}>🗑️</Button>
          ) : null}
        </div>
      )
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.lg, animation: 'fadeIn 0.3s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: theme.typography.h2, fontWeight: 700, color: theme.colors.textPrimary }}>
            🔑 Rent A Car
          </h1>
          <p style={{ margin: `${theme.spacing.xs} 0 0`, fontSize: theme.typography.small, color: theme.colors.textLight }}>
            Araç kiralama işlemlerini yönetin
          </p>
        </div>
        <div style={{ display: 'flex', gap: theme.spacing.sm }}>
          <Button variant="outline" onClick={() => setShowVehicleForm(true)}>➕ Araç Ekle</Button>
          <Button variant="primary" onClick={() => {
            const available = vehicles.filter(v =>
              v.status === 'MÜSAİT' &&
              (!v.activeMaintenanceStatuses || v.activeMaintenanceStatuses.length === 0)
            );
            if (available.length === 0) {
              setReservationConfirm(true);
            } else {
              setForm({ ...form, status: 'AKTİF' });
              setShowForm(true);
            }
          }}>➕ Yeni Kiralama</Button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: theme.spacing.sm, borderBottom: `2px solid ${theme.colors.border}` }}>
        {(['vehicles', 'rentals', 'all'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: `${theme.spacing.sm} ${theme.spacing.lg}`,
              background: 'none',
              border: 'none',
              borderBottom: `2px solid ${activeTab === tab ? theme.colors.primary : 'transparent'}`,
              color: activeTab === tab ? theme.colors.primary : theme.colors.textLight,
              fontWeight: activeTab === tab ? 600 : 400,
              cursor: 'pointer',
              fontSize: theme.typography.body,
              fontFamily: theme.typography.fontFamily,
              transition: `all ${theme.transitions.fast}`,
            }}
          >
            {tab === 'vehicles' ? 'Araç Listesi' : tab === 'rentals' ? 'Aktif Kiralamalar' : 'Tüm Kiralamalar'}
          </button>
        ))}
      </div>

      {/* Content */}
      <Card padding="sm" noPadding>
        <Table
          columns={activeTab === 'vehicles' ? vehicleColumns : rentalColumns}
          data={activeTab === 'vehicles' ? vehicles : activeTab === 'rentals' ? rentals.filter(r => r.status === 'AKTİF') : rentals}
          loading={loading}
          emptyText={activeTab === 'vehicles' ? 'Araç bulunmuyor' : activeTab === 'rentals' ? 'Aktif kiralama bulunmuyor' : 'Kiralama kaydı bulunmuyor'}
        />
      </Card>

      {/* Add Rental Modal */}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Yeni Kiralama" size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowForm(false)}>İptal</Button>
            <Button variant="primary" onClick={handleSubmit}>Kaydet</Button>
          </>
        }>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              Müşteri Seç (Opsiyonel)
            </label>
            <select
              value=""
              onChange={(e) => handleGuestSelect(e.target.value)}
              style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
                outline: 'none', boxSizing: 'border-box',
              }}
            >
              <option value="">— Müşteri Seçiniz —</option>
              {guests.map((g: any) => {
                const phoneDisplay = (g.phone || '').replace(/\D/g, '').replace(/^(\d{2})(\d{3})(\d{3})(\d{2})(\d{2})$/, '+$1 $2 $3 $4 $5') || g.phone || '';
                return <option key={g.id} value={g.id}>{g.name} {phoneDisplay ? `(${phoneDisplay})` : ''}</option>;
              })}
            </select>
            <div style={{ marginTop: theme.spacing.xs, textAlign: 'right' }}>
              <span
                onClick={() => { setGuestForm({ name: '', phone: '', email: '', idType: 'tc', passportNo: '', country: '', notes: '' }); setShowGuestForm(true); }}
                style={{ color: theme.colors.primary, cursor: 'pointer', fontSize: theme.typography.small, fontWeight: 500 }}
              >
                + Müşteri Ekle
              </span>
            </div>
          </div>
          {form.customerName && (
            <div style={{ gridColumn: '1 / -1', marginBottom: 0 }}>
              <div style={{
                padding: theme.spacing.md, background: theme.colors.surface,
                borderRadius: theme.borderRadius.md, border: `1px solid ${theme.colors.border}`,
                display: 'flex', alignItems: 'center', gap: theme.spacing.md, flexWrap: 'wrap',
              }}>
                <strong style={{ fontSize: theme.typography.body }}>{form.customerName}</strong>
                {form.idNumber && <span style={{ fontFamily: theme.typography.fontFamilyMono, fontSize: theme.typography.small, color: theme.colors.textLight }}>{form.idType === 'tc' ? 'TCKN' : 'Pasaport'}: {form.idNumber}</span>}
                {form.phone && <span style={{ fontSize: theme.typography.small, color: theme.colors.textLight }}>{form.phone}</span>}
                {form.country && <span style={{ fontSize: theme.typography.small, color: theme.colors.textLight }}>{form.country}</span>}
                <button
                  onClick={() => setForm(f => ({ ...f, customerName: '', idNumber: '', idType: 'tc', phone: '', email: '', country: '' }))}
                  style={{
                    marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: theme.typography.xs, color: theme.colors.danger, fontWeight: 500,
                  }}
                >✕ Değiştir</button>
              </div>
            </div>
          )}
          <Input label="Başlangıç *" type="date" value={form.startDate} onChange={(e) => setForm({...form, startDate: e.target.value})} />
          <Input label="Bitiş *" type="date" value={form.endDate} onChange={(e) => setForm({...form, endDate: e.target.value})} />
          <Input label="Günlük Ücret" value={form.dailyPrice} onChange={(e) => setForm({...form, dailyPrice: e.target.value})} />
          <Input label="Toplam Ücret" value={form.totalPrice} onChange={(e) => setForm({...form, totalPrice: e.target.value})} />
        </div>
      </Modal>

      {/* Quick Add Customer Modal */}
      <Modal
        isOpen={showGuestForm}
        onClose={() => { setShowGuestForm(false); setGuestForm({ name: '', phone: '', email: '', idType: 'tc', passportNo: '', country: '', notes: '' }); }}
        title="Yeni Müşteri Ekle"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => { setShowGuestForm(false); setGuestForm({ name: '', phone: '', email: '', idType: 'tc', passportNo: '', country: '', notes: '' }); }}>İptal</Button>
            <Button variant="primary" onClick={handleGuestSubmit}>Kaydet</Button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
          <Input label="Ad Soyad *" value={guestForm.name} onChange={(e) => setGuestForm({ ...guestForm, name: e.target.value })} placeholder="Ad soyad girin" />
          <PhoneInput label="Telefon" value={guestForm.phone} onChange={(v) => setGuestForm({ ...guestForm, phone: v })} placeholder="5XX XXX XX XX" />
          <Input label="E-posta" value={guestForm.email} onChange={(e) => setGuestForm({ ...guestForm, email: e.target.value })} placeholder="ornek@email.com" />
          <div>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              {guestForm.idType === 'tc' ? 'TC Kimlik No' : 'Pasaport No'}
            </label>
            <div style={{ display: 'flex', gap: theme.spacing.xs }}>
              <select
                value={guestForm.idType}
                onChange={(e) => setGuestForm({ ...guestForm, idType: e.target.value, passportNo: '' })}
                style={{
                  width: '140px', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                  border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                  fontSize: theme.typography.small, fontFamily: theme.typography.fontFamily,
                  color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
                  outline: 'none', boxSizing: 'border-box', flexShrink: 0,
                }}
              >
                <option value="tc">TCKN</option>
                <option value="pasaport">Pasaport</option>
              </select>
              <input
                value={guestForm.passportNo}
                onChange={(e) => {
                  const val = guestForm.idType === 'tc'
                    ? e.target.value.replace(/\D/g, '').slice(0, 11)
                    : e.target.value;
                  setGuestForm({ ...guestForm, passportNo: val });
                }}
                placeholder={guestForm.idType === 'tc' ? '11 haneli TCKN' : 'Pasaport numarası'}
                maxLength={guestForm.idType === 'tc' ? 11 : undefined}
                style={{
                  flex: 1, padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                  border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                  fontSize: theme.typography.body, fontFamily: theme.typography.fontFamilyMono,
                  color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
                  outline: 'none', boxSizing: 'border-box',
                }}
              />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              Ülke *
            </label>
            <select
              value={guestForm.country}
              onChange={(e) => setGuestForm({ ...guestForm, country: e.target.value })}
              style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
                outline: 'none', boxSizing: 'border-box',
              }}
            >
              <option value="">Seçiniz</option>
              {countries.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div style={{ marginTop: theme.spacing.md }}>
          <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
            Özel Notlar / Hassasiyetler
          </label>
          <textarea
            value={guestForm.notes}
            onChange={(e) => setGuestForm({ ...guestForm, notes: e.target.value })}
            placeholder="Gıda alerjileri, sağlık durumları, özel istekler..."
            rows={4}
            style={{
              width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
              border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
              fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
              color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
              outline: 'none', boxSizing: 'border-box', resize: 'vertical',
              lineHeight: 1.6
            }}
          />
        </div>
      </Modal>

      {/* Edit Rental Modal */}
      <Modal isOpen={showEditForm} onClose={() => { setShowEditForm(false); setEditingRental(null); }} title="Kiralamayı Güncelle" size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => { setShowEditForm(false); setEditingRental(null); }}>İptal</Button>
            <Button variant="primary" onClick={handleUpdate}>Güncelle</Button>
          </>
        }>
        {editingRental && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
            <div style={{
              padding: theme.spacing.md, background: theme.colors.surface,
              borderRadius: theme.borderRadius.md, border: `1px solid ${theme.colors.border}`
            }}>
              <div style={{ fontSize: theme.typography.small, fontWeight: 600, color: theme.colors.textSecondary, marginBottom: theme.spacing.sm }}>
                📋 Mevcut Kiralama Bilgileri
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.sm, fontSize: theme.typography.small }}>
                <div><strong>Müşteri:</strong> {editingRental.customerName}</div>
                <div><strong>Araç:</strong> {editingRental.vehicleInfo || editingRental.vehiclePlate}</div>
                <div><strong>Başlangıç:</strong> {editingRental.startDate}</div>
                <div><strong>Günlük Ücret:</strong> {formatTRY(editingRental.dailyPrice)} ₺</div>
                <div><strong>Bitiş:</strong> {editingRental.endDate}</div>
                <div><strong>Toplam Ücret:</strong> {formatTRY(editingRental.totalPrice)} ₺</div>
              </div>
            </div>

            <div style={{
              padding: theme.spacing.md, background: theme.colors.surface,
              borderRadius: theme.borderRadius.md, border: `1px solid ${theme.colors.border}`
            }}>
              <div style={{ fontSize: theme.typography.small, fontWeight: 600, color: theme.colors.textSecondary, marginBottom: theme.spacing.sm }}>
                ✏️ Güncelleme Yap
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
                <Input label="Yeni Bitiş Tarihi" type="date" value={editingRental.endDate} onChange={(e) => setEditingRental({...editingRental, endDate: e.target.value})} />
                <Input label="Yeni Toplam Ücret" value={editingRental.totalPrice?.toString() || ''} onChange={(e) => setEditingRental({...editingRental, totalPrice: Number(e.target.value.replace(/\D/g, '')) || 0})} />
                <PhoneInput label="Telefon" value={editingRental.phone || ''} onChange={(v) => setEditingRental({...editingRental, phone: v})} placeholder="5XX XXX XX XX" />
                <div>
                  <Input label="E-posta" type="email" value={editingRental.email || ''} onChange={(e) => {
                    const raw = e.target.value;
                    if (/[çÇğĞıİöÖşŞüÜ]/.test(raw)) {
                      setEmailWarning('Türkçe karakter kullanmayınız!');
                    } else {
                      setEmailWarning('');
                    }
                    setEditingRental({...editingRental, email: formatEmail(raw)});
                  }} placeholder="ornek@mail.com" />
                  {emailWarning && <div style={{ marginTop: '4px', fontSize: theme.typography.xs, color: theme.colors.danger }}>⚠️ {emailWarning}</div>}
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
                    {editingRental.idType === 'tc' ? 'TC Kimlik No' : 'Pasaport No'}
                  </label>
                  <div style={{ display: 'flex', gap: theme.spacing.xs }}>
                    <select
                      value={editingRental.idType || 'tc'}
                      onChange={(e) => setEditingRental({...editingRental, idType: e.target.value, idNumber: ''})}
                      style={{
                        width: '140px', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                        border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                        fontSize: theme.typography.small, fontFamily: theme.typography.fontFamily,
                        color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
                        outline: 'none', boxSizing: 'border-box', flexShrink: 0,
                      }}
                    >
                      <option value="tc">TCKN</option>
                      <option value="pasaport">Pasaport</option>
                    </select>
                    <input
                      value={editingRental.idNumber || ''}
                      onChange={(e) => {
                        const val = (editingRental.idType || 'tc') === 'tc'
                          ? e.target.value.replace(/\D/g, '').slice(0, 11)
                          : e.target.value;
                        setEditingRental({...editingRental, idNumber: val});
                      }}
                      placeholder={editingRental.idType === 'tc' ? '11 haneli TCKN' : 'Pasaport numarası'}
                      maxLength={editingRental.idType === 'tc' ? 11 : undefined}
                      style={{
                        flex: 1, padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                        border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                        fontSize: theme.typography.body, fontFamily: theme.typography.fontFamilyMono,
                        color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
                        outline: 'none', boxSizing: 'border-box',
                      }}
                    />
                  </div>
                </div>
                <Input label="Notlar" value={editingRental.notes || ''} onChange={(e) => setEditingRental({...editingRental, notes: e.target.value})} />
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Vehicle Modal */}
      <Modal isOpen={showVehicleForm} onClose={() => setShowVehicleForm(false)} title="Yeni Araç Ekle"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowVehicleForm(false)}>İptal</Button>
            <Button variant="primary" onClick={handleAddVehicle}>Kaydet</Button>
          </>
        }>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
          <Input label="Plaka *" value={vehicleForm.plate} onChange={(e) => setVehicleForm({...vehicleForm, plate: formatPlate(e.target.value)})} placeholder="Örn: 34 ABC 123" maxLength={11} />
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>Marka *</label>
            <select value={vehicleForm.brand} onChange={(e) => setVehicleForm({...vehicleForm, brand: e.target.value, model: ''})} style={{
              width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`, border: `1px solid ${theme.colors.border}`,
              borderRadius: theme.borderRadius.md, fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
              color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground, outline: 'none', boxSizing: 'border-box',
            }}>
              <option value="">Seçiniz</option>
              {carBrandsList.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>Model *</label>
            <select value={vehicleForm.model} onChange={(e) => setVehicleForm({...vehicleForm, model: e.target.value})} disabled={!vehicleForm.brand} style={{
              width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`, border: `1px solid ${theme.colors.border}`,
              borderRadius: theme.borderRadius.md, fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
              color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground, outline: 'none', boxSizing: 'border-box',
            }}>
              <option value="">Seçiniz</option>
              {vehicleForm.brand && carBrands[vehicleForm.brand]?.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <Input label="Yıl *" type="number" value={vehicleForm.year} onChange={(e) => setVehicleForm({...vehicleForm, year: e.target.value})} />
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>Segment</label>
            <select value={vehicleForm.segment} onChange={(e) => setVehicleForm({...vehicleForm, segment: e.target.value})} style={{
              width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`, border: `1px solid ${theme.colors.border}`,
              borderRadius: theme.borderRadius.md, fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
              color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground, outline: 'none', boxSizing: 'border-box',
            }}>
              <option value="EKONOMİ">Ekonomik</option>
              <option value="ORTA">Orta</option>
              <option value="PREMIUM">Lüks</option>
              <option value="VIP">VIP</option>
            </select>
          </div>
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>Yakıt Tipi</label>
            <select value={vehicleForm.fuelType} onChange={(e) => setVehicleForm({...vehicleForm, fuelType: e.target.value})} style={{
              width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`, border: `1px solid ${theme.colors.border}`,
              borderRadius: theme.borderRadius.md, fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
              color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground, outline: 'none', boxSizing: 'border-box',
            }}>
              <option value="BENZİN">Benzin</option>
              <option value="DİZEL">Dizel</option>
              <option value="LPG">LPG</option>
              <option value="HYBRID">Hibrit</option>
              <option value="ELEKTRİK">Elektrik</option>
            </select>
          </div>
          <Input label="Km" value={vehicleForm.km} onChange={(e) => setVehicleForm({...vehicleForm, km: e.target.value.replace(/\D/g, '')})} />
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>Özmal mı?</label>
            <select value={vehicleForm.isOzmal} onChange={(e) => setVehicleForm({...vehicleForm, isOzmal: e.target.value})} style={{
              width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`, border: `1px solid ${theme.colors.border}`,
              borderRadius: theme.borderRadius.md, fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
              color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground, outline: 'none', boxSizing: 'border-box',
            }}>
              <option value="yes">Evet</option>
              <option value="no">Hayır</option>
            </select>
          </div>
          <Input label="Sahibi" value={vehicleForm.ownerName} onChange={(e) => setVehicleForm({...vehicleForm, ownerName: e.target.value.toUpperCase()})} />
          <Input label="Şasi No (VIN)" value={vehicleForm.vin} onChange={(e) => setVehicleForm({...vehicleForm, vin: e.target.value.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, '').slice(0, 17)})} maxLength={17} />
          {vehicleForm.isOzmal === 'yes' && (
            <Input label="Sigorta Başlangıç" type="date" value={vehicleForm.insuranceStartDate} onChange={(e) => setVehicleForm({...vehicleForm, insuranceStartDate: e.target.value})} />
          )}
        </div>
      </Modal>

      {/* Edit Vehicle Modal */}
      <Modal isOpen={showEditVehicleForm} onClose={() => { setShowEditVehicleForm(false); setEditingVehicle(null); }} title="Araç Düzenle"
        footer={
          <>
            <Button variant="ghost" onClick={() => { setShowEditVehicleForm(false); setEditingVehicle(null); }}>İptal</Button>
            <Button variant="primary" onClick={handleEditVehicle}>Güncelle</Button>
          </>
        }>
        {editingVehicle && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md }}>
            <Input label="Plaka *" value={editingVehicle.plate} onChange={(e) => setEditingVehicle({...editingVehicle, plate: formatPlate(e.target.value)})} placeholder="Örn: 34 ABC 123" maxLength={11} />
            <div style={{ marginBottom: theme.spacing.md }}>
              <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>Marka *</label>
              <select value={editingVehicle.brand || ''} onChange={(e) => setEditingVehicle({...editingVehicle, brand: e.target.value, model: ''})} style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`, border: `1px solid ${theme.colors.border}`,
                borderRadius: theme.borderRadius.md, fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground, outline: 'none', boxSizing: 'border-box',
              }}>
                <option value="">Seçiniz</option>
                {carBrandsList.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div style={{ marginBottom: theme.spacing.md }}>
              <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>Model *</label>
              <select value={editingVehicle.model || ''} onChange={(e) => setEditingVehicle({...editingVehicle, model: e.target.value})} disabled={!editingVehicle.brand} style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`, border: `1px solid ${theme.colors.border}`,
                borderRadius: theme.borderRadius.md, fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground, outline: 'none', boxSizing: 'border-box',
              }}>
                <option value="">Seçiniz</option>
                {editingVehicle.brand && carBrands[editingVehicle.brand]?.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <Input label="Yıl *" type="number" value={editingVehicle.year?.toString() || ''} onChange={(e) => setEditingVehicle({...editingVehicle, year: e.target.value})} />
            <div style={{ marginBottom: theme.spacing.md }}>
              <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>Segment</label>
              <select value={editingVehicle.segment || 'EKONOMİ'} onChange={(e) => setEditingVehicle({...editingVehicle, segment: e.target.value})} style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`, border: `1px solid ${theme.colors.border}`,
                borderRadius: theme.borderRadius.md, fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground, outline: 'none', boxSizing: 'border-box',
              }}>
                <option value="EKONOMİ">Ekonomik</option>
                <option value="ORTA">Orta</option>
                <option value="PREMIUM">Lüks</option>
                <option value="VIP">VIP</option>
              </select>
            </div>
            <div style={{ marginBottom: theme.spacing.md }}>
              <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>Yakıt Tipi</label>
              <select value={editingVehicle.fuelType || 'BENZİN'} onChange={(e) => setEditingVehicle({...editingVehicle, fuelType: e.target.value})} style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`, border: `1px solid ${theme.colors.border}`,
                borderRadius: theme.borderRadius.md, fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground, outline: 'none', boxSizing: 'border-box',
              }}>
                <option value="BENZİN">Benzin</option>
                <option value="DİZEL">Dizel</option>
                <option value="LPG">LPG</option>
                <option value="HYBRID">Hibrit</option>
                <option value="ELEKTRİK">Elektrik</option>
              </select>
            </div>
            <Input label="Km" value={editingVehicle.km?.toString() || ''} onChange={(e) => setEditingVehicle({...editingVehicle, km: e.target.value.replace(/\D/g, '')})} />
            <div style={{ marginBottom: theme.spacing.md }}>
              <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>Özmal mı?</label>
              <select value={editingVehicle.isOzmal || 'no'} onChange={(e) => setEditingVehicle({...editingVehicle, isOzmal: e.target.value})} style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`, border: `1px solid ${theme.colors.border}`,
                borderRadius: theme.borderRadius.md, fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground, outline: 'none', boxSizing: 'border-box',
              }}>
                <option value="yes">Evet</option>
                <option value="no">Hayır</option>
              </select>
            </div>
            <Input label="Sahibi" value={editingVehicle.ownerName || ''} onChange={(e) => setEditingVehicle({...editingVehicle, ownerName: e.target.value.toUpperCase()})} />
            <Input label="Şasi No (VIN)" value={editingVehicle.vin || ''} onChange={(e) => setEditingVehicle({...editingVehicle, vin: e.target.value.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, '').slice(0, 17)})} maxLength={17} />
            {(editingVehicle.isOzmal || 'no') === 'yes' && (
              <Input label="Sigorta Başlangıç" type="date" value={editingVehicle.insuranceStartDate || ''} onChange={(e) => setEditingVehicle({...editingVehicle, insuranceStartDate: e.target.value})} />
            )}
          </div>
        )}
      </Modal>

      {/* Info Modal (Maintenance History) */}
      <Modal
        isOpen={showInfoModal}
        onClose={() => setShowInfoModal(null)}
        title={`Araç Detay - ${showInfoModal?.plate || ''}`}
        size="lg"
      >
        {showInfoModal && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.sm, marginBottom: theme.spacing.lg, padding: theme.spacing.md, background: theme.colors.surface, borderRadius: theme.borderRadius.md, border: `1px solid ${theme.colors.border}` }}>
              <div><strong>Plaka:</strong> {showInfoModal.plate}</div>
              <div><strong>Marka/Model:</strong> {showInfoModal.brand} {showInfoModal.model}</div>
              <div><strong>Yıl:</strong> {showInfoModal.year}</div>
              <div><strong>Durum:</strong> {STATUS_LABELS[showInfoModal.status] || showInfoModal.status}</div>
              {showInfoModal.km != null && <div><strong>Km:</strong> {showInfoModal.km}</div>}
              {showInfoModal.vin && <div><strong>Şasi No:</strong> {showInfoModal.vin}</div>}
            </div>

            <h4 style={{ margin: `0 0 ${theme.spacing.sm}`, fontSize: theme.typography.h4, fontWeight: 600, color: theme.colors.textPrimary }}>
              🛠 Araç Bakım & Arıza Geçmişi
            </h4>
            {logsLoading ? (
              <p style={{ color: theme.colors.textLight, fontSize: theme.typography.small }}>Yükleniyor...</p>
            ) : maintenanceLogs.length === 0 ? (
              <p style={{ color: theme.colors.textLight, fontSize: theme.typography.small, fontStyle: 'italic' }}>
                Bu araca ait geçmiş kayıt bulunmamaktadır.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.sm }}>
                {maintenanceLogs.map((log: any) => (
                  <div key={log.id} style={{
                    padding: theme.spacing.md,
                    borderRadius: theme.borderRadius.md,
                    background: theme.colors.surface,
                    border: `1px solid ${theme.colors.border}`,
                    borderLeft: `3px solid ${log.statusType === 'BAKIMDA' ? theme.colors.warning : theme.colors.danger}`,
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: theme.spacing.xs }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.xs, flexWrap: 'wrap' }}>
                        <span style={{
                          display: 'inline-block', padding: '2px 8px', borderRadius: '10px',
                          fontSize: '11px', fontWeight: 600,
                          background: log.statusType === 'BAKIMDA' ? `${theme.colors.warning}20` : `${theme.colors.danger}20`,
                          color: log.statusType === 'BAKIMDA' ? theme.colors.warning : theme.colors.danger,
                        }}>
                          {log.statusType === 'BAKIMDA' ? 'Bakım' : 'Arıza'}
                        </span>
                        {log.completed && (
                          <span style={{
                            display: 'inline-block', padding: '2px 8px', borderRadius: '10px',
                            fontSize: '11px', fontWeight: 600,
                            background: `${theme.colors.success}20`, color: theme.colors.success,
                          }}>
                            Tamamlandı
                          </span>
                        )}
                        {log.completedAt && (
                          <span style={{ fontSize: theme.typography.xs, color: theme.colors.textLight }}>
                            {new Date(log.completedAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                        {!log.completed && (
                          <span style={{ fontSize: theme.typography.xs, color: theme.colors.textLight }}>
                            {new Date(log.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>
                      {!log.completed && (
                        <button
                          onClick={() => handleCompleteLog(log.id)}
                          style={{
                            background: `${theme.colors.success}15`, border: `1px solid ${theme.colors.success}30`,
                            borderRadius: theme.borderRadius.sm, padding: '4px 10px',
                            cursor: 'pointer', fontSize: theme.typography.xs, fontWeight: 600,
                            color: theme.colors.success, whiteSpace: 'nowrap',
                            display: 'flex', alignItems: 'center', gap: '4px',
                          }}
                        >
                          ✓ Tamamla
                        </button>
                      )}
                    </div>
                    <p style={{ margin: `${theme.spacing.xs} 0`, fontSize: theme.typography.small, color: theme.colors.textPrimary, whiteSpace: 'pre-wrap' }}>
                      {log.description}
                    </p>
                    <div style={{ display: 'flex', gap: theme.spacing.md, fontSize: theme.typography.xs, color: theme.colors.textSecondary }}>
                      {log.estimatedReturnDate && (
                        <span>📅 Dönüş: {new Date(log.estimatedReturnDate).toLocaleDateString('tr-TR')}</span>
                      )}
                      {log.cost && (
                        <span>💰 Maliyet: {Number(log.cost).toLocaleString('tr-TR')} ₺</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Status Change Detail Modal */}
      <Modal
        isOpen={statusNoteModal.show}
        onClose={() => setStatusNoteModal({ show: false, vehicleId: 0, newStatus: '', description: '', estimatedReturnDate: '', cost: '' })}
        title={`${statusNoteModal.newStatus === 'BAKIMDA' ? 'Bakım' : 'Arıza'} Kaydı`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setStatusNoteModal({ show: false, vehicleId: 0, newStatus: '', description: '', estimatedReturnDate: '', cost: '' })}>İptal</Button>
            <Button variant="primary" onClick={confirmStatusNote} disabled={statusUpdating !== null}>
              {statusUpdating !== null ? 'Kaydediliyor...' : 'Kaydet'}
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
          <p style={{ margin: 0, fontSize: theme.typography.small, color: theme.colors.textSecondary }}>
            <strong>Araç:</strong> {statusNoteModal.vehicleId ? vehicles.find(v => v.id === statusNoteModal.vehicleId)?.plate || statusNoteModal.vehicleId : ''}
          </p>
          <div>
            <label style={{ display: 'block', marginBottom: theme.spacing.xs, fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>
              Açıklama *
            </label>
            <textarea
              value={statusNoteModal.description}
              onChange={(e) => setStatusNoteModal({ ...statusNoteModal, description: e.target.value })}
              placeholder={`${statusNoteModal.newStatus === 'BAKIMDA' ? 'Bakım' : 'Arıza'} açıklaması girin...`}
              rows={4}
              style={{
                width: '100%', padding: `${theme.spacing.sm} ${theme.spacing.md}`,
                border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
                fontSize: theme.typography.body, fontFamily: theme.typography.fontFamily,
                color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
                outline: 'none', boxSizing: 'border-box', resize: 'vertical', lineHeight: 1.6
              }}
            />
          </div>
          <Input label="Tahmini Dönüş Tarihi" type="date" value={statusNoteModal.estimatedReturnDate}
            onChange={(e) => setStatusNoteModal({ ...statusNoteModal, estimatedReturnDate: e.target.value })}
          />
          <Input label="Maliyet (₺)" value={statusNoteModal.cost}
            onChange={(e) => setStatusNoteModal({ ...statusNoteModal, cost: e.target.value.replace(/\D/g, '') })}
            placeholder="Maliyet girin"
          />
        </div>
      </Modal>

      {/* Confirm & Alert Modals */}
      <ConfirmModal
        isOpen={confirm.show}
        title={confirm.title}
        message={confirm.message}
        variant={confirm.variant || 'primary'}
        confirmText="Evet"
        cancelText="İptal"
        onConfirm={confirm.onConfirm}
        onCancel={() => setConfirm(c => ({ ...c, show: false }))}
      />
      <ConfirmModal
        isOpen={reservationConfirm}
        title="Rezervasyon"
        message="⚠️ Kiralanabilir araç bulunmuyor. Rezervasyon (BEKLEMEDE) olarak kaydetmek ister misiniz?"
        variant="outline"
        confirmText="Evet, rezervasyon yap"
        cancelText="İptal"
        onConfirm={() => {
          setReservationConfirm(false);
          setForm({ ...form, status: 'BEKLEMEDE' });
          setShowForm(true);
        }}
        onCancel={() => setReservationConfirm(false)}
      />
      <ConfirmModal
        isOpen={phoneDuplicateConfirm.show}
        title="Telefon Numarası Uyarısı"
        message={`${phoneDuplicateConfirm.guestPhone} numarası "${phoneDuplicateConfirm.guestName}" müşterisine kayıtlıdır. Yine de kaydetmek istiyor musunuz?`}
        confirmText="Evet, Kaydet"
        cancelText="İptal"
        variant="outline"
        onConfirm={phoneDuplicateConfirm.onConfirm}
        onCancel={() => setPhoneDuplicateConfirm(c => ({ ...c, show: false }))}
      />
    </div>
  );
}

export default RentalsPage;

