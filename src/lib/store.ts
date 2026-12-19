import { useCallback, useEffect, useMemo, useState } from 'react';
import { EXERCISE_MAP } from '../data/exercises';
import {
  DEFAULT_SETTINGS,
  EQUIPMENT,
  MUSCLES,
  type AppData,
  type Exercise,
  type Muscle,
  type RoutineExercise,
  type Settings,
  type WorkoutDay,
} from '../types';
import { uid } from './util';

const KEY = 'wp.data.v1';

export function emptyData(): AppData {
  return { version: 1, days: [], customExercises: [], settings: { ...DEFAULT_SETTINGS }, onboarded: false };
}

const num = (v: unknown, fallback: number | null): number | null =>
  typeof v === 'number' && isFinite(v) ? v : fallback;
const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback);
const muscles = (v: unknown): Muscle[] =>
  Array.isArray(v) ? (v.filter((m) => (MUSCLES as readonly string[]).includes(m)) as Muscle[]) : [];

export function sanitizeExercise(e: any): Exercise | null {
  if (!e || typeof e.id !== 'string' || typeof e.name !== 'string') return null;
  return {
    id: e.id,
    name: e.name.slice(0, 80),
    primaryMuscles: muscles(e.primaryMuscles),
    secondaryMuscles: muscles(e.secondaryMuscles),
    equipment: (EQUIPMENT as readonly string[]).includes(e.equipment) ? e.equipment : 'Other',
    category: 'Custom',
    bodyweight: !!e.bodyweight,
    custom: true,
  };
}

export function sanitizeRoutineExercise(e: any): RoutineExercise | null {
  if (!e || typeof e.exerciseId !== 'string') return null;
  return {
    uid: str(e.uid) || uid(),
    exerciseId: e.exerciseId,
    sets: Math.max(0, Math.min(99, Math.round(num(e.sets, 3)!))),
    reps: str(e.reps, '10').slice(0, 20),
    weightKg: num(e.weightKg, null),
    bw: !!e.bw,
    note: str(e.note).slice(0, 140),
    estOverrideMin: num(e.estOverrideMin, null),
    recordedMin: num(e.recordedMin, null),
  };
}

export function sanitizeDays(v: unknown): WorkoutDay[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((d) => d && typeof d === 'object')
    .map((d: any) => ({
      id: str(d.id) || uid(),
      name: str(d.name, 'Workout').slice(0, 40) || 'Workout',
      exercises: Array.isArray(d.exercises)
        ? (d.exercises.map(sanitizeRoutineExercise).filter(Boolean) as RoutineExercise[])
        : [],
    }));
}

export function sanitizeData(raw: any): AppData {
  const base = emptyData();
  if (!raw || typeof raw !== 'object') return base;
  const s = raw.settings || {};
  const settings: Settings = {
    unit: s.unit === 'lb' ? 'lb' : 'kg',
    workSec: num(s.workSec, DEFAULT_SETTINGS.workSec)!,
    restSec: num(s.restSec, DEFAULT_SETTINGS.restSec)!,
    setupSec: num(s.setupSec, DEFAULT_SETTINGS.setupSec)!,
  };
  const days = sanitizeDays(raw.days);
  return {
    version: 1,
    days,
    customExercises: Array.isArray(raw.customExercises)
      ? (raw.customExercises.map(sanitizeExercise).filter(Boolean) as Exercise[])
      : [],
    settings,
    onboarded: !!raw.onboarded || days.length > 0,
  };
}

function load(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? sanitizeData(JSON.parse(raw)) : emptyData();
  } catch {
    return emptyData();
  }
}

export function newRoutineExercise(ex: Exercise): RoutineExercise {
  return {
    uid: uid(),
    exerciseId: ex.id,
    sets: 3,
    reps: '8-12',
    weightKg: null,
    bw: !!ex.bodyweight,
    note: '',
    estOverrideMin: null,
    recordedMin: null,
  };
}

export function useAppData() {
  const [data, setData] = useState<AppData>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* storage full or unavailable */
    }
  }, [data]);

  const lookup = useMemo(() => {
    const custom = Object.fromEntries(data.customExercises.map((e) => [e.id, e]));
    return (id: string): Exercise | undefined => EXERCISE_MAP[id] ?? custom[id];
  }, [data.customExercises]);

  const updateDay = useCallback((dayId: string, fn: (d: WorkoutDay) => WorkoutDay) => {
    setData((p) => ({ ...p, days: p.days.map((d) => (d.id === dayId ? fn(d) : d)) }));
  }, []);

  const actions = useMemo(
    () => ({
      replaceAll: (next: AppData) => setData(next),
      setSettings: (patch: Partial<Settings>) => setData((p) => ({ ...p, settings: { ...p.settings, ...patch } })),
      setOnboarded: () => setData((p) => ({ ...p, onboarded: true })),
      addDays: (days: WorkoutDay[], customExercises: Exercise[] = [], replace = false) =>
        setData((p) => {
          const known = new Set(p.customExercises.map((c) => c.id));
          return {
            ...p,
            onboarded: true,
            days: replace ? days : [...p.days, ...days],
            customExercises: [...p.customExercises, ...customExercises.filter((c) => !known.has(c.id))],
          };
        }),
      addDay: (name: string): string => {
        const id = uid();
        setData((p) => ({ ...p, onboarded: true, days: [...p.days, { id, name, exercises: [] }] }));
        return id;
      },
      renameDay: (dayId: string, name: string) => updateDay(dayId, (d) => ({ ...d, name })),
      deleteDay: (dayId: string) => setData((p) => ({ ...p, days: p.days.filter((d) => d.id !== dayId) })),
      duplicateDay: (dayId: string): string => {
        const id = uid();
        setData((p) => {
          const i = p.days.findIndex((d) => d.id === dayId);
          if (i < 0) return p;
          const src = p.days[i];
          const copy: WorkoutDay = {
            id,
            name: `${src.name} (copy)`.slice(0, 40),
            exercises: src.exercises.map((e) => ({ ...e, uid: uid() })),
          };
          const days = [...p.days];
          days.splice(i + 1, 0, copy);
          return { ...p, days };
        });
        return id;
      },
      moveDay: (dayId: string, dir: -1 | 1) =>
        setData((p) => {
          const i = p.days.findIndex((d) => d.id === dayId);
          const j = i + dir;
          if (i < 0 || j < 0 || j >= p.days.length) return p;
          const days = [...p.days];
          [days[i], days[j]] = [days[j], days[i]];
          return { ...p, days };
        }),
      addExercise: (dayId: string, ex: Exercise) =>
        updateDay(dayId, (d) => ({ ...d, exercises: [...d.exercises, newRoutineExercise(ex)] })),
      updateExercise: (dayId: string, exUid: string, patch: Partial<RoutineExercise>) =>
        updateDay(dayId, (d) => ({
          ...d,
          exercises: d.exercises.map((e) => (e.uid === exUid ? { ...e, ...patch } : e)),
        })),
      removeExercise: (dayId: string, exUid: string) =>
        updateDay(dayId, (d) => ({ ...d, exercises: d.exercises.filter((e) => e.uid !== exUid) })),
      moveExercise: (dayId: string, exUid: string, dir: -1 | 1) =>
        updateDay(dayId, (d) => {
          const i = d.exercises.findIndex((e) => e.uid === exUid);
          const j = i + dir;
          if (i < 0 || j < 0 || j >= d.exercises.length) return d;
          const exercises = [...d.exercises];
          [exercises[i], exercises[j]] = [exercises[j], exercises[i]];
          return { ...d, exercises };
        }),
      addCustomExercise: (ex: Exercise) => setData((p) => ({ ...p, customExercises: [...p.customExercises, ex] })),
      deleteCustomExercise: (id: string) =>
        setData((p) => ({
          ...p,
          customExercises: p.customExercises.filter((c) => c.id !== id),
          days: p.days.map((d) => ({ ...d, exercises: d.exercises.filter((e) => e.exerciseId !== id) })),
        })),
    }),
    [updateDay],
  );

  return { data, lookup, actions };
}

export type Actions = ReturnType<typeof useAppData>['actions'];
export type Lookup = ReturnType<typeof useAppData>['lookup'];
