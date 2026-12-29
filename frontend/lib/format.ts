import { appConfig } from '@/data';

const { locale, timeZone } = appConfig;

const dateFormat = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone });
const shortDateFormat = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone });
const timeFormat = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', timeZone });
const isoDateFormat = new Intl.DateTimeFormat('en-CA', { timeZone });
const shareFormat = new Intl.NumberFormat(locale, { style: 'percent' });
const changeFormat = new Intl.NumberFormat(locale, {
  style: 'percent',
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

export function formatMoney(amount: number, currency: string, fractionDigits = 2): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(amount);
}

export function formatWholeMoney(amount: number, currency: string): string {
  return formatMoney(amount, currency, 0);
}

export function formatShare(ratio: number): string {
  const smallest = 0.01;
  return ratio > 0 && ratio < smallest / 2 ? `<${shareFormat.format(smallest)}` : shareFormat.format(ratio);
}

export function formatChange(ratio: number): string {
  return changeFormat.format(ratio);
}

export function formatDate(value: string): string {
  return dateFormat.format(new Date(value));
}

export function formatDateTime(value: string): string {
  const date = new Date(value);
  const thisYear = toIsoDate(date).slice(0, 4) === toIsoDate(new Date()).slice(0, 4);
  return `${(thisYear ? shortDateFormat : dateFormat).format(date)}, ${timeFormat.format(date)}`;
}

/** Formats a `YYYY-MM` month without shifting it across time zones. */
export function formatMonth(month: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(`${month}-01T00:00:00Z`));
}

export function toIsoDate(date: Date): string {
  return isoDateFormat.format(date);
}

export function maskAccountNumber(accountNumber: string): string {
  return `•••• ${accountNumber.slice(-4)}`;
}

export function getInitials(name: string): string {
  const words = name.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return [words[0], words.length > 1 ? words.at(-1) : undefined]
    .map((word) => word?.[0]?.toUpperCase() ?? '')
    .join('');
}
