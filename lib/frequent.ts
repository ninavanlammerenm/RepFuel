export type LoggedFood = {
  food_name: string | null;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
};

export type FrequentFood = {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  count: number;
};

// Verwacht de nieuwste regels eerst: de portie van de laatste keer wint.
export function frequentFoods(logs: LoggedFood[], limit = 10): FrequentFood[] {
  const byName = new Map<string, FrequentFood>();
  for (const log of logs) {
    const name = log.food_name?.trim();
    if (!name) continue;
    const key = name.toLowerCase();
    const found = byName.get(key);
    if (found) {
      found.count += 1;
      continue;
    }
    byName.set(key, {
      name,
      calories: log.calories ?? 0,
      protein: log.protein ?? 0,
      carbs: log.carbs ?? 0,
      fat: log.fat ?? 0,
      count: 1,
    });
  }
  // Sortering is stabiel, dus bij gelijke stand staat het laatst gegeten bovenaan.
  return [...byName.values()].sort((a, b) => b.count - a.count).slice(0, limit);
}
