import { format, parseISO, differenceInCalendarDays, subDays } from 'date-fns';

export const DATE_FORMAT = 'yyyy-MM-dd';

export function todayKey(): string {
  return format(new Date(), DATE_FORMAT);
}

export function dateKeyFor(d: Date): string {
  return format(d, DATE_FORMAT);
}

export function dateKeyDaysAgo(n: number): string {
  return format(subDays(new Date(), n), DATE_FORMAT);
}

export function formatDisplayDate(dateKey: string): string {
  return format(parseISO(dateKey), 'EEEE, d MMMM');
}

export function daysBetween(a: string, b: string): number {
  return differenceInCalendarDays(parseISO(a), parseISO(b));
}
