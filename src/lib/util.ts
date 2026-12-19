import type { RoutineExercise, Settings, Unit, WorkoutDay } from '../types';

export function uid(): string {
  const c = globalThis.crypto as Crypto | undefined;
  if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

const LB_PER_KG = 2.2046226218;

export function kgToUnit(kg: number, unit: Unit): number {
  return unit === 'kg' ? kg : kg * LB_PER_KG;
}
export function unitToKg(v: number, unit: Unit): number {
  return unit === 'kg' ? v : v / LB_PER_KG;
}
/** Round for display: up to 2 decimals, trailing zeros dropped. */
export function fmtNum(n: number): string {
  return String(Math.round(n * 100) / 100);
}

export function formatWeight(re: RoutineExercise, unit: Unit): string {
  const w = re.weightKg != null ? `${fmtNum(kgToUnit(re.weightKg, unit))} ${unit}` : '';
  if (re.bw) return w ? `BW + ${w}` : 'BW';
  return w || '—';
}

export function autoEstimateMin(sets: number, s: Settings): number {
  const sec = Math.max(0, sets) * (s.workSec + s.restSec) + s.setupSec;
  return sec / 60;
}

export function estimateMin(re: RoutineExercise, s: Settings): number {
  return re.estOverrideMin ?? autoEstimateMin(re.sets, s);
}

export function fmtMin(min: number): string {
  if (!isFinite(min) || min <= 0) return '0 min';
  const total = Math.round(min);
  if (total < 60) return `${total} min`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

export function fmtClock(ms: number): string {
  const s = Math.floor(ms / 1000);
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

export interface DayTime {
  total: number;
  estimated: number;
  recorded: number;
  recordedCount: number;
  count: number;
}

export function dayTime(day: WorkoutDay, s: Settings): DayTime {
  let total = 0;
  let estimated = 0;
  let recorded = 0;
  let recordedCount = 0;
  for (const re of day.exercises) {
    const est = estimateMin(re, s);
    estimated += est;
    if (re.recordedMin != null) {
      recorded += re.recordedMin;
      recordedCount++;
      total += re.recordedMin;
    } else {
      total += est;
    }
  }
  return { total, estimated, recorded, recordedCount, count: day.exercises.length };
}

export function clampInt(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(n)));
}
