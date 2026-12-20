export const colors = {
  primary: '#EA580C',
  primaryDark: '#C2410C',
  primarySoft: '#FFEDD5',
  accent: '#F97316',
  accentSoft: '#FFF7ED',
  bg: '#F6F7FB',
  card: '#FFFFFF',
  text: '#111827',
  muted: '#6B7280',
  border: '#E5E7EB',
  success: '#10B981',
  successSoft: '#ECFDF5',
  danger: '#EF4444',
  dangerSoft: '#FEF2F2',
  live: '#DC2626',
  white: '#FFFFFF',
};

export const inr = (n: number) =>
  n === 0 ? 'Free' : `₹${n.toLocaleString('en-IN')}`;
