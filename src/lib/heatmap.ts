import { MUSCLES, type Exercise, type Muscle, type WorkoutDay } from '../types';

export type Level = 0 | 1 | 2 | 3 | 4;
export type LevelMap = Partial<Record<Muscle, Level>>;

export interface Contribution {
  exerciseName: string;
  dayName: string;
  role: 'Primary' | 'Secondary';
  sets: number;
  effective: number;
}

export interface MuscleStat {
  muscle: Muscle;
  effective: number;
  contributions: Contribution[];
}

export type Scope = 'day' | 'week';

/** Effective-set thresholds for Light / Moderate / High / Very High. */
export const THRESHOLDS: Record<Scope, [number, number, number]> = {
  day: [3, 6, 10],
  week: [5, 10, 16],
};

export const LEVEL_NAMES = ['Light', 'Moderate', 'High', 'Very High'] as const;

export function levelFor(effective: number, scope: Scope): Level {
  if (effective <= 0) return 0;
  const [a, b, c] = THRESHOLDS[scope];
  if (effective < a) return 1;
  if (effective < b) return 2;
  if (effective < c) return 3;
  return 4;
}

/**
 * Effective Sets = (Primary × 1.0 × sets) + (Secondary × 0.5 × sets)
 */
export function computeStats(days: WorkoutDay[], lookup: (id: string) => Exercise | undefined): Record<Muscle, MuscleStat> {
  const stats = Object.fromEntries(
    MUSCLES.map((m) => [m, { muscle: m, effective: 0, contributions: [] as Contribution[] }]),
  ) as Record<Muscle, MuscleStat>;

  for (const day of days) {
    for (const re of day.exercises) {
      const ex = lookup(re.exerciseId);
      if (!ex) continue;
      const sets = Math.max(0, re.sets || 0);
      const add = (m: Muscle, role: Contribution['role'], factor: number) => {
        const effective = sets * factor;
        stats[m].effective += effective;
        stats[m].contributions.push({ exerciseName: ex.name, dayName: day.name, role, sets, effective });
      };
      ex.primaryMuscles.forEach((m) => add(m, 'Primary', 1));
      ex.secondaryMuscles.filter((m) => !ex.primaryMuscles.includes(m)).forEach((m) => add(m, 'Secondary', 0.5));
    }
  }
  for (const m of MUSCLES) stats[m].contributions.sort((a, b) => b.effective - a.effective);
  return stats;
}

export function statsToLevels(stats: Record<Muscle, MuscleStat>, scope: Scope): LevelMap {
  const out: LevelMap = {};
  for (const m of MUSCLES) out[m] = levelFor(stats[m].effective, scope);
  return out;
}

/** Exercise preview: primary = darkest, secondary = light. */
export function exerciseLevels(primary: Muscle[], secondary: Muscle[]): LevelMap {
  const out: LevelMap = {};
  secondary.forEach((m) => (out[m] = 2));
  primary.forEach((m) => (out[m] = 4));
  return out;
}
