import { toNumber } from './number';

const activityFactors: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  extra: 1.9,
};

const goalAdjustments: Record<string, number> = {
  lose: -300,
  maintain: 0,
  gain: 300,
  recomp: 0,
};

export const ACTIVITY_LABELS: Record<string, string> = {
  sedentary: 'Not very active',
  light: 'A little active',
  moderate: 'Pretty active',
  active: 'Very active',
  extra: 'Extremely active',
};

export const GOAL_LABELS: Record<string, string> = {
  lose: 'Lose weight',
  maintain: 'Maintain weight',
  gain: 'Gain muscle',
  recomp: 'Recomp',
};

export type TargetInput = {
  gender: string;
  birthDate: string; // 'dag maand jaar'
  height: string | number;
  weight: string | number;
  bodyFat?: string | number | null;
  activityLevel: string;
  goal: string;
};

export function calculateTargets(data: TargetInput) {
  const weight = toNumber(data.weight);
  const height = toNumber(data.height);
  const activityFactor = activityFactors[data.activityLevel] ?? 1.55;
  const goalAdjustment = goalAdjustments[data.goal] ?? 0;

  const birthYear = parseInt(data.birthDate.split(' ')[2]);
  const age = new Date().getFullYear() - birthYear;
  const bodyFat = toNumber(data.bodyFat ?? 0);

  let bmr = 0;

  if (bodyFat > 0) {
    // Katch-McArdle (met lichaamsvet%)
    const lbm = weight * (1 - bodyFat / 100);
    bmr = 370 + 21.6 * lbm;
  } else if (data.gender === 'Male') {
    // Mifflin-St Jeor (zonder lichaamsvet%)
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }

  const tdee = bmr * activityFactor;
  const calories = Math.round(tdee + goalAdjustment);
  const protein = Math.round(weight * 2);
  const fat = Math.round((calories * 0.25) / 9);
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));

  return { calories, protein, carbs, fat };
}
