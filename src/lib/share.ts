import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import type { Exercise, WorkoutDay } from '../types';
import { uid } from './util';

export interface SharePayload {
  v: 1;
  days: WorkoutDay[];
  customExercises: Exercise[];
}

export function buildShareUrl(days: WorkoutDay[], customExercises: Exercise[], includeStats: boolean): string {
  const usedIds = new Set(days.flatMap((d) => d.exercises.map((e) => e.exerciseId)));
  const payload: SharePayload = {
    v: 1,
    days: days.map((d) => ({
      ...d,
      exercises: d.exercises.map((e) =>
        includeStats ? e : { ...e, weightKg: null, recordedMin: null },
      ),
    })),
    customExercises: customExercises.filter((c) => usedIds.has(c.id)),
  };
  const hash = 'import=' + compressToEncodedURIComponent(JSON.stringify(payload));
  return `${location.origin}${location.pathname}#${hash}`;
}

export function parseShareHash(hash: string): SharePayload | null {
  const m = hash.match(/^#?import=(.+)$/);
  if (!m) return null;
  try {
    const json = decompressFromEncodedURIComponent(m[1]);
    if (!json) return null;
    const data = JSON.parse(json);
    if (!data || !Array.isArray(data.days)) return null;
    return {
      v: 1,
      days: data.days as WorkoutDay[],
      customExercises: Array.isArray(data.customExercises) ? data.customExercises : [],
    };
  } catch {
    return null;
  }
}

/** Fresh ids so imported days never collide with existing ones. */
export function reIdDays(days: WorkoutDay[]): WorkoutDay[] {
  return days.map((d) => ({
    ...d,
    id: uid(),
    exercises: (d.exercises || []).map((e) => ({ ...e, uid: uid() })),
  }));
}
