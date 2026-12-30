export type Stats = {
  workouts: number;
  longestStreak: number;
  foodDays: number;
  weighIns: number;
  routines: number;
};

export type Achievement = {
  id: string;
  emoji: string;
  title: string;
  description: string;
  current: number;
  target: number;
};

// Alles wordt berekend uit wat al is opgeslagen; er wordt niets apart bewaard.
export function achievements(stats: Stats): Achievement[] {
  const list: [string, string, string, string, keyof Stats, number][] = [
    ['w1', '🏁', 'First workout', 'Finish your first workout', 'workouts', 1],
    ['w10', '💪', '10 workouts', 'Finish 10 workouts', 'workouts', 10],
    ['w50', '🏋️', '50 workouts', 'Finish 50 workouts', 'workouts', 50],
    ['w100', '🏆', '100 workouts', 'Finish 100 workouts', 'workouts', 100],
    ['s2', '🔥', 'On a roll', 'Train 2 weeks in a row', 'longestStreak', 2],
    ['s4', '🔥', 'A month strong', 'Train 4 weeks in a row', 'longestStreak', 4],
    ['s12', '⚡', 'Unstoppable', 'Train 12 weeks in a row', 'longestStreak', 12],
    ['r1', '📋', 'Planner', 'Create your first routine', 'routines', 1],
    ['f7', '🥗', 'Food diary', 'Log food on 7 days', 'foodDays', 7],
    ['f30', '🍽️', 'Nutrition pro', 'Log food on 30 days', 'foodDays', 30],
    ['g1', '⚖️', 'First weigh-in', 'Log your weight once', 'weighIns', 1],
    ['g10', '📈', 'Tracking progress', 'Log your weight 10 times', 'weighIns', 10],
  ];
  return list.map(([id, emoji, title, description, key, target]) => ({
    id,
    emoji,
    title,
    description,
    target,
    current: Math.min(stats[key], target),
  }));
}
