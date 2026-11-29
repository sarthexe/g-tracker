const IST_OFFSET_MINUTES = 330; // UTC+05:30
const MS_PER_DAY = 86_400_000;

/**
 * Returns the current wall-clock Date inside IST, regardless of device timezone.
 * All schedule decisions use this so the app agrees with the exam clock.
 */
export function getISTDate(now: Date = new Date()): Date {
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000;
  return new Date(utcMs + IST_OFFSET_MINUTES * 60_000);
}

export function getTodayISO(now: Date = new Date()): string {
  const ist = getISTDate(now);
  const year = ist.getFullYear();
  const month = String(ist.getMonth() + 1).padStart(2, '0');
  const day = String(ist.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseISODateLocal(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

export function daysUntil(targetISO: string, now: Date = new Date()): number {
  const today = parseISODateLocal(getTodayISO(now)).getTime();
  const target = parseISODateLocal(targetISO).getTime();
  return Math.round((target - today) / MS_PER_DAY);
}

export function formatShortDate(isoDate: string): string {
  return parseISODateLocal(isoDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatLongDate(isoDate: string): string {
  return parseISODateLocal(isoDate).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
