// Elk woord moet voorkomen in de naam, de Engelse naam of het merk.
export function searchWords(input: string): string[] {
  // Aanhalingstekens en backslashes zouden het databasefilter breken.
  return input.toLowerCase().replace(/["\\]/g, '').split(/\s+/).filter(Boolean).slice(0, 5);
}

const ALIASES: Record<string, string> = { ah: 'albert heijn' };

export function wordFilter(word: string): string {
  const conditions = ['name', 'name_en', 'brand'].map((column) => `${column}.ilike."%${word}%"`);
  if (ALIASES[word]) conditions.push(`brand.ilike."%${ALIASES[word]}%"`);
  return conditions.join(',');
}
