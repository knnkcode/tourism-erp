import React from 'react';
import { theme } from '../../theme';

const countryCodes = [
  { value: '+90', label: '🇹🇷 +90' },
  { value: '+49', label: '🇩🇪 +49' },
  { value: '+44', label: '🇬🇧 +44' },
  { value: '+31', label: '🇳🇱 +31' },
  { value: '+33', label: '🇫🇷 +33' },
  { value: '+32', label: '🇧🇪 +32' },
  { value: '+43', label: '🇦🇹 +43' },
  { value: '+41', label: '🇨🇭 +41' },
  { value: '+39', label: '🇮🇹 +39' },
  { value: '+34', label: '🇪🇸 +34' },
  { value: '+30', label: '🇬🇷 +30' },
  { value: '+45', label: '🇩🇰 +45' },
  { value: '+46', label: '🇸🇪 +46' },
  { value: '+47', label: '🇳🇴 +47' },
  { value: '+48', label: '🇵🇱 +48' },
  { value: '+351', label: '🇵🇹 +351' },
  { value: '+353', label: '🇮🇪 +353' },
  { value: '+358', label: '🇫🇮 +358' },
  { value: '+36', label: '🇭🇺 +36' },
  { value: '+40', label: '🇷🇴 +40' },
  { value: '+420', label: '🇨🇿 +420' },
  { value: '+421', label: '🇸🇰 +421' },
  { value: '+359', label: '🇧🇬 +359' },
  { value: '+385', label: '🇭🇷 +385' },
  { value: '+386', label: '🇸🇮 +386' },
  { value: '+387', label: '🇧🇦 +387' },
  { value: '+389', label: '🇲🇰 +389' },
  { value: '+381', label: '🇷🇸 +381' },
  { value: '+380', label: '🇺🇦 +380' },
  { value: '+7', label: '🇷🇺 +7' },
  { value: '+994', label: '🇦🇿 +994' },
  { value: '+995', label: '🇬🇪 +995' },
  { value: '+374', label: '🇦🇲 +374' },
  { value: '+98', label: '🇮🇷 +98' },
  { value: '+964', label: '🇮🇶 +964' },
  { value: '+965', label: '🇰🇼 +965' },
  { value: '+966', label: '🇸🇦 +966' },
  { value: '+971', label: '🇦🇪 +971' },
  { value: '+974', label: '🇶🇦 +974' },
  { value: '+968', label: '🇴🇲 +968' },
  { value: '+973', label: '🇧🇭 +973' },
  { value: '+962', label: '🇯🇴 +962' },
  { value: '+961', label: '🇱🇧 +961' },
  { value: '+972', label: '🇮🇱 +972' },
  { value: '+20', label: '🇪🇬 +20' },
  { value: '+212', label: '🇲🇦 +212' },
  { value: '+213', label: '🇩🇿 +213' },
  { value: '+216', label: '🇹🇳 +216' },
  { value: '+218', label: '🇱🇾 +218' },
  { value: '+1', label: '🇺🇸🇨🇦 +1' },
  { value: '+52', label: '🇲🇽 +52' },
  { value: '+55', label: '🇧🇷 +55' },
  { value: '+86', label: '🇨🇳 +86' },
  { value: '+81', label: '🇯🇵 +81' },
  { value: '+82', label: '🇰🇷 +82' },
  { value: '+91', label: '🇮🇳 +91' },
  { value: '+998', label: '🇺🇿 +998' },
  { value: '+996', label: '🇰🇬 +996' },
  { value: '+992', label: '🇹🇯 +992' },
  { value: '+993', label: '🇹🇲 +993' },
  { value: '+61', label: '🇦🇺 +61' },
];

function formatNumber(digits: string): string {
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  if (digits.length <= 8) return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 8)} ${digits.slice(8)}`;
}

function parsePhone(value: string): { code: string; number: string } {
  if (!value) return { code: '+90', number: '' };
  const s = value.trim();
  if (s.startsWith('+')) {
    for (const cc of countryCodes) {
      if (s.startsWith(cc.value)) {
        const rest = s.slice(cc.value.length);
        return { code: cc.value, number: rest.replace(/\D/g, '') };
      }
    }
    return { code: '+90', number: s.slice(1).replace(/\D/g, '') };
  }
  const digits = s.replace(/\D/g, '');
  if (digits.startsWith('05')) return { code: '+90', number: digits.slice(1) };
  if (digits.startsWith('90') && digits.length > 10) return { code: '+90', number: digits.slice(2) };
  return { code: '+90', number: digits };
}

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
}

export const PhoneInput: React.FC<PhoneInputProps> = ({ value, onChange, label, placeholder }) => {
  const parsed = parsePhone(value);

  const handleCodeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCode = e.target.value;
    onChange(`${newCode}${parsed.number}`);
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '');
    onChange(`${parsed.code}${digits}`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.xs, width: '100%' }}>
      {label && <label style={{ fontSize: theme.typography.small, fontWeight: 500, color: theme.colors.textSecondary }}>{label}</label>}
      <div style={{ display: 'flex', gap: theme.spacing.xs, alignItems: 'stretch' }}>
        <select
          value={parsed.code}
          onChange={handleCodeChange}
          style={{
            width: '110px', flexShrink: 0,
            padding: `${theme.spacing.sm} ${theme.spacing.xs}`,
            border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
            fontSize: theme.typography.small, fontFamily: theme.typography.fontFamilyMono,
            color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
            outline: 'none', textAlign: 'center', cursor: 'pointer',
          }}
        >
          {countryCodes.map(cc => (
            <option key={cc.value} value={cc.value}>{cc.label}</option>
          ))}
        </select>
        <input
          value={formatNumber(parsed.number)}
          onChange={handleNumberChange}
          placeholder={placeholder || '5XX XXX XX XX'}
          style={{
            flex: 1,
            padding: `${theme.spacing.sm} ${theme.spacing.md}`,
            border: `1px solid ${theme.colors.border}`, borderRadius: theme.borderRadius.md,
            fontSize: theme.typography.body, fontFamily: theme.typography.fontFamilyMono,
            color: theme.colors.textPrimary, backgroundColor: theme.colors.cardBackground,
            outline: 'none', boxSizing: 'border-box',
          }}
        />
      </div>
    </div>
  );
};

export default PhoneInput;
