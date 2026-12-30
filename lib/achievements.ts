import type { IconName } from '../components/icon';

export type Stats = {
  workouts: number;
  longestStreak: number;
  foodDays: number;
  weighIns: number;
  routines: number;
};

export type Achievement = {
  id: string;
  icon: IconName;
  title: string;
  description: string;
  current: number;
  target: number;
};

// Alles wordt berekend uit wat al is opgeslagen; er wordt niets apart bewaard.
export function achievements(stats: Stats): Achievement[] {
  const list: [string, IconName, string, string, keyof Stats, number][] = [
    ['w1', 'flag', 'First workout', 'Finish your first workout', 'workouts', 1],
    ['w10', 'barbell', '10 workouts', 'Finish 10 workouts', 'workouts', 10],
    ['w50', 'fitness', '50 workouts', 'Finish 50 workouts', 'workouts', 50],
    ['w100', 'trophy', '100 workouts', 'Finish 100 workouts', 'workouts', 100],
    ['s2', 'flame', 'On a roll', 'Train 2 weeks in a row', 'longestStreak', 2],
    ['s4', 'flame', 'A month strong', 'Train 4 weeks in a row', 'longestStreak', 4],
    ['s12', 'flash', 'Unstoppable', 'Train 12 weeks in a row', 'longestStreak', 12],
    ['r1', 'clipboard', 'Planner', 'Create your first routine', 'routines', 1],
    ['f7', 'nutrition', 'Food diary', 'Log food on 7 days', 'foodDays', 7],
    ['f30', 'restaurant', 'Nutrition pro', 'Log food on 30 days', 'foodDays', 30],
    ['g1', 'scale', 'First weigh-in', 'Log your weight once', 'weighIns', 1],
    ['g10', 'trending-up', 'Tracking progress', 'Log your weight 10 times', 'weighIns', 10],
  ];
  return list.map(([id, icon, title, description, key, target]) => ({
    id,
    icon,
    title,
    description,
    target,
    current: Math.min(stats[key], target),
  }));
}
