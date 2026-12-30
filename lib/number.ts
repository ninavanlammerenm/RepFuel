// Leest een ingevoerd getal, ook met een komma (82,5). Geeft 0 als het geen getal is.
export function toNumber(value: string | number): number {
  return parseFloat(String(value).replace(',', '.')) || 0;
}
