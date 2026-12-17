import { toLocalDateString } from '@shared/date';

/**
 * Format last sync time as relative time (e.g., "2m ago", "now")
 */
export function formatLastSync(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'baru saja';
  if (diffMins < 60) return `${diffMins}m yang lalu`;
  if (diffHours < 24) return `${diffHours}h yang lalu`;
  if (diffDays < 7) return `${diffDays}d yang lalu`;

  return date.toLocaleDateString('id-ID');
}

/**
 * Format number as currency (IDR). `+ 0` turns -0 into 0, otherwise it prints "-Rp 0".
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value + 0);
}

/**
 * Format date as local date string
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Format date as month and year (e.g., "Mar 2026")
 */
export function formatMonthYear(date: Date | string): string {
  return new Date(date).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
}

/**
 * Format date for input (YYYY-MM-DD) in the device's timezone.
 * Not toISOString(): that is UTC, so in WIB local midnight becomes the day before.
 */
export function formatDateInput(date: Date | string): string {
  return toLocalDateString(typeof date === 'string' ? new Date(date) : date);
}
