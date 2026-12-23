/**
 * Format utility functions for PennyWise
 */

/**
 * Format centavos as PHP currency (e.g., 123456 -> "₱1,234.56")
 * @param centavos - Amount in centavos
 * @returns Formatted currency string
 */
export function formatCurrency(centavos: number): string {
  if (!Number.isInteger(centavos)) {
    console.warn(
      `formatCurrency received non-integer: ${centavos}, rounding to nearest integer`
    );
    centavos = Math.round(centavos);
  }

  const pesos = Math.floor(Math.abs(centavos) / 100);
  const cents = Math.abs(centavos) % 100;
  const sign = centavos < 0 ? '-' : '';

  return `${sign}₱${pesos.toLocaleString('en-US')}.${cents.toString().padStart(2, '0')}`;
}

/**
 * Parse currency string to centavos
 * @param currencyStr - Currency string (e.g., "1,234.56" or "₱1,234.56")
 * @returns Amount in centavos
 */
export function parseCurrency(currencyStr: string): number {
  const cleaned = currencyStr.replace(/[₱,\s]/g, '');
  const amount = parseFloat(cleaned);

  if (Number.isNaN(amount)) {
    return 0;
  }

  return Math.round(amount * 100);
}

/**
 * Format a date in ISO format (YYYY-MM-DD HH:MM:SS)
 * @param date - Date object or string
 * @returns Formatted date string
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

/**
 * Format a date as short date (e.g., "Dec 23, 2026")
 * @param date - Date object or string
 * @returns Formatted date string
 */
export function formatDateShort(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format a date as long date (e.g., "Tuesday, December 23, 2026")
 * @param date - Date object or string
 * @returns Formatted date string
 */
export function formatDateLong(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format time (e.g., "02:30 PM")
 * @param date - Date object or string
 * @returns Formatted time string
 */
export function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}
