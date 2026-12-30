import { localDate } from './date';

// Maandag van de week waarin de datum valt
function monday(date: Date): Date {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
  return result;
}

// Aantal weken achter elkaar met minstens één workout. De lopende week breekt de reeks nog niet.
export function weekStreak(dates: string[], now: Date = new Date()): number {
  const weeks = new Set(dates.map((date) => localDate(monday(new Date(date)))));
  const week = monday(now);
  if (!weeks.has(localDate(week))) week.setDate(week.getDate() - 7);

  let streak = 0;
  while (weeks.has(localDate(week))) {
    streak++;
    week.setDate(week.getDate() - 7);
  }
  return streak;
}

// Langste reeks weken achter elkaar ooit.
export function longestStreak(dates: string[]): number {
  const weeks = [...new Set(dates.map((date) => localDate(monday(new Date(date)))))].sort();
  let best = 0;
  let run = 0;
  let expected = '';
  for (const week of weeks) {
    run = week === expected ? run + 1 : 1;
    best = Math.max(best, run);
    const [year, month, day] = week.split('-').map(Number);
    expected = localDate(new Date(year, month - 1, day + 7));
  }
  return best;
}
