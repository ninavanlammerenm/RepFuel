export const MIN_AGE = 16;

// Leeftijd in hele jaren. Maand is 0 tot 11.
export function ageInYears(year: number, month: number, day: number, today: Date = new Date()): number {
  const birthdayPassed = today.getMonth() > month || (today.getMonth() === month && today.getDate() >= day);
  return today.getFullYear() - year - (birthdayPassed ? 0 : 1);
}
