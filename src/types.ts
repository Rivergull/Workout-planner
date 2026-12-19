export const MUSCLES = [
  'chest',
  'upper-back',
  'lower-back',
  'trapezius',
  'deltoids',
  'biceps',
  'triceps',
  'forearm',
  'abs',
  'obliques',
  'gluteal',
  'quadriceps',
  'hamstring',
  'adductors',
  'calves',
] as const;

export type Muscle = (typeof MUSCLES)[number];

export const MUSCLE_LABELS: Record<Muscle, string> = {
  chest: 'Chest',
  'upper-back': 'Upper Back / Lats',
  'lower-back': 'Lower Back',
  trapezius: 'Traps',
  deltoids: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearm: 'Forearms',
  abs: 'Abs',
  obliques: 'Obliques',
  gluteal: 'Glutes',
  quadriceps: 'Quads',
  hamstring: 'Hamstrings',
  adductors: 'Adductors',
  calves: 'Calves',
};

export const EQUIPMENT = ['Barbell', 'Dumbbell', 'Cable', 'Machine', 'Bodyweight', 'Kettlebell', 'Band', 'Other'] as const;
export type Equipment = (typeof EQUIPMENT)[number];

export type Category = 'Chest' | 'Back' | 'Shoulders' | 'Arms' | 'Legs' | 'Core' | 'Custom';

export interface Exercise {
  id: string;
  name: string;
  primaryMuscles: Muscle[];
  secondaryMuscles: Muscle[];
  equipment: Equipment;
  category: Category;
  /** Bodyweight-based lift (Pull-Up, Dip…): BW toggle defaults on. */
  bodyweight?: boolean;
  custom?: boolean;
}

export interface RoutineExercise {
  uid: string;
  exerciseId: string;
  sets: number;
  reps: string;
  /** Stored in kg. `null` = not set. When `bw` is on, this is the *added* load. */
  weightKg: number | null;
  bw: boolean;
  note: string;
  /** Manual estimated-time override, minutes. `null` = auto. */
  estOverrideMin: number | null;
  /** User-recorded real duration, minutes. */
  recordedMin: number | null;
}

export interface WorkoutDay {
  id: string;
  name: string;
  exercises: RoutineExercise[];
}

export type ThemePref = 'system' | 'light' | 'dark';
export type Unit = 'kg' | 'lb';

export interface Settings {
  unit: Unit;
  workSec: number;
  restSec: number;
  setupSec: number;
}

export interface AppData {
  version: 1;
  days: WorkoutDay[];
  customExercises: Exercise[];
  settings: Settings;
  onboarded: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  unit: 'kg',
  workSec: 45,
  restSec: 90,
  setupSec: 60,
};
