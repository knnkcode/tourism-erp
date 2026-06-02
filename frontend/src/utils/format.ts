export function formatNumberInput(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';
  return Number(digits).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
