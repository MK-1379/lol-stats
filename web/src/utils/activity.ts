export type CalendarCell = { date: string; played: boolean } | null;

const DAY_MS = 24 * 60 * 60 * 1000;

function toIsoDay(date: Date) {
  return date.toISOString().slice(0, 10);
}

function mondayIndex(date: Date) {
  return (date.getUTCDay() + 6) % 7;
}

export function buildYearGrid(year: number, played: ReadonlySet<string>) {
  const first = new Date(Date.UTC(year, 0, 1));
  const cells: CalendarCell[] = Array.from({ length: mondayIndex(first) }, () => null);

  for (let date = first; date.getUTCFullYear() === year; date = new Date(date.getTime() + DAY_MS)) {
    const day = toIsoDay(date);
    cells.push({ date: day, played: played.has(day) });
  }

  const weeks: CalendarCell[][] = [];
  for (let start = 0; start < cells.length; start += 7) {
    const week = cells.slice(start, start + 7);
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }
  return weeks;
}

const monthFormatter = new Intl.DateTimeFormat("es-ES", { month: "short", timeZone: "UTC" });

export function monthLabels(weeks: CalendarCell[][]) {
  const labels: { week: number; label: string }[] = [];
  weeks.forEach((week, index) => {
    const firstOfMonth = week.find((cell) => cell?.date.endsWith("-01"));
    if (firstOfMonth) {
      labels.push({ week: index, label: monthFormatter.format(new Date(firstOfMonth.date)) });
    }
  });
  return labels;
}

export function longestStreak(days: readonly string[]) {
  let best = 0;
  let current = 0;
  let previous: number | null = null;

  for (const day of [...days].sort()) {
    const time = Date.parse(`${day}T00:00:00Z`);
    current = previous !== null && time - previous === DAY_MS ? current + 1 : 1;
    best = Math.max(best, current);
    previous = time;
  }
  return best;
}

export function yearsWithActivity(days: readonly string[]) {
  return [...new Set(days.map((day) => Number(day.slice(0, 4))))].sort((a, b) => a - b);
}

export function busiestMonth(days: readonly string[]) {
  const counts = new Map<string, number>();
  for (const day of days) {
    const month = day.slice(0, 7);
    counts.set(month, (counts.get(month) ?? 0) + 1);
  }
  let best: { month: string; days: number } | null = null;
  for (const [month, count] of counts) {
    if (!best || count > best.days) best = { month, days: count };
  }
  return best;
}

const monthNameFormatter = new Intl.DateTimeFormat("es-ES", { month: "long", timeZone: "UTC" });

export function formatMonthName(month: string) {
  return monthNameFormatter.format(new Date(`${month}-01T00:00:00Z`));
}
