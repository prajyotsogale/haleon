import { toIsoDate } from '@/lib/format';

const MAX_MONTHS = 12;

interface Period {
  from: string;
  to: string;
}

export function currentMonth(): Period {
  const today = toIsoDate(new Date());
  return { from: `${today.slice(0, 7)}-01`, to: today };
}

export function periodError({ from, to }: Period): string | undefined {
  if (!from || !to) {
    return 'Choose a start and end date';
  }
  if (from > to) {
    return 'The start date must not be after the end date';
  }
  const limit = new Date(`${from}T00:00:00Z`);
  limit.setUTCMonth(limit.getUTCMonth() + MAX_MONTHS);
  return limit.toISOString().slice(0, 10) < to ? 'Choose a period of up to 12 months' : undefined;
}
