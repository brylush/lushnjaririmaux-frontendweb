// weekStart is een string 'YYYY-MM-DD' (zoals de API); new Date('YYYY-MM-DD') zou UTC zijn,
// daarom altijd via lokale datums werken

export function parseDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function toDateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function isMonday(value: string): boolean {
  return parseDate(value).getDay() === 1;
}

// maandag van volgende week: de standaard voor een nieuwe weekplanning
export function nextMonday(today = new Date()): string {
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const daysUntilMonday = ((8 - date.getDay()) % 7) || 7;
  date.setDate(date.getDate() + daysUntilMonday);
  return toDateString(date);
}

const dateFormat = new Intl.DateTimeFormat('nl-BE', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

// bv. '14 december 2026 – 20 december 2026' wordt '14 – 20 december 2026'
export function formatWeek(weekStart: string): string {
  const start = parseDate(weekStart);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return dateFormat.formatRange(start, end);
}
