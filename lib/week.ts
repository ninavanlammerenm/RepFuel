import { localDate } from './date';

export type DayLog = { date: string; calories: number | null; protein: number | null };
export type Day = { date: string; calories: number; protein: number; logged: boolean };

// De laatste 7 dagen, oudste eerst, ook dagen zonder invoer.
export function lastSevenDays(logs: DayLog[], today: Date = new Date()): Day[] {
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(today);
    day.setDate(day.getDate() - (6 - i));
    const date = localDate(day);
    const ofDay = logs.filter((log) => log.date === date);
    return {
      date,
      calories: Math.round(ofDay.reduce((sum, log) => sum + (log.calories || 0), 0)),
      protein: Math.round(ofDay.reduce((sum, log) => sum + (log.protein || 0), 0)),
      logged: ofDay.length > 0,
    };
  });
}

// Vandaag is nog niet af en telt daarom niet mee in het gemiddelde.
export function weekAverage(days: Day[]) {
  const done = days.slice(0, -1).filter((day) => day.logged);
  if (done.length === 0) return null;
  const mean = (key: 'calories' | 'protein') => Math.round(done.reduce((sum, day) => sum + day[key], 0) / done.length);
  return { calories: mean('calories'), protein: mean('protein'), days: done.length };
}
