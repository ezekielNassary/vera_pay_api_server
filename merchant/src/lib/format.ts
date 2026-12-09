// Locale is pinned to en-US and the code is prepended by hand: `en-TZ` renders
// the shilling as "TSh", while the platform (and the API contracts) use "TZS".
const amount = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

const compact = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

/** 40000 -> "TZS 40,000" */
export function money(value: number): string {
  const sign = value < 0 ? '-' : '';
  return `${sign}TZS ${amount.format(Math.abs(value))}`;
}

/** 1250000 -> "1.3M" — for KPI tiles where the digit count would wrap. */
export function compactNumber(value: number): string {
  return compact.format(value);
}

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

export function dateTime(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : dateFormatter.format(date);
}

export function dayLabel(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'short' }).format(new Date(iso));
}
