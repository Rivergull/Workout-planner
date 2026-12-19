import type { Category, Equipment, Exercise, Muscle } from '../types';

/**
 * Bundled exercise library — no runtime fetches, works fully offline.
 * Muscles map 1:1 onto the body diagram's regions.
 */
function ex(
  id: string,
  name: string,
  category: Category,
  equipment: Equipment,
  primaryMuscles: Muscle[],
  secondaryMuscles: Muscle[] = [],
  bodyweight = false,
): Exercise {
  return { id, name, category, equipment, primaryMuscles, secondaryMuscles, ...(bodyweight ? { bodyweight } : {}) };
}

export const EXERCISES: Exercise[] = [
  // ── Chest ───────────────────────────────────────────────
  ex('barbell-bench-press', 'Barbell Bench Press', 'Chest', 'Barbell', ['chest'], ['triceps', 'deltoids']),
  ex('flat-dumbbell-bench-press', 'Flat Dumbbell Bench Press', 'Chest', 'Dumbbell', ['chest'], ['triceps', 'deltoids']),
  ex('incline-dumbbell-bench-press', 'Incline Dumbbell Bench Press', 'Chest', 'Dumbbell', ['chest', 'deltoids'], ['triceps']),
  ex('decline-dumbbell-bench-press', 'Decline Dumbbell Bench Press', 'Chest', 'Dumbbell', ['chest'], ['triceps', 'deltoids']),
  ex('incline-barbell-bench-press', 'Incline Barbell Bench Press', 'Chest', 'Barbell', ['chest', 'deltoids'], ['triceps']),
  ex('machine-chest-press', 'Machine Chest Press', 'Chest', 'Machine', ['chest'], ['triceps', 'deltoids']),
  ex('cable-fly', 'Cable Fly', 'Chest', 'Cable', ['chest'], ['deltoids']),
  ex('dumbbell-fly', 'Dumbbell Fly', 'Chest', 'Dumbbell', ['chest'], ['deltoids']),
  ex('pec-deck', 'Pec Deck', 'Chest', 'Machine', ['chest'], ['deltoids']),
  ex('push-up', 'Push-Up', 'Chest', 'Bodyweight', ['chest'], ['triceps', 'deltoids', 'abs'], true),
  ex('dip', 'Dip', 'Chest', 'Bodyweight', ['chest', 'triceps'], ['deltoids'], true),

  // ── Back ────────────────────────────────────────────────
  ex('pull-up', 'Pull-Up', 'Back', 'Bodyweight', ['upper-back'], ['biceps', 'forearm', 'trapezius'], true),
  ex('chin-up', 'Chin-Up', 'Back', 'Bodyweight', ['upper-back', 'biceps'], ['forearm'], true),
  ex('lat-pulldown', 'Lat Pulldown', 'Back', 'Cable', ['upper-back'], ['biceps', 'forearm']),
  ex('chest-supported-dumbbell-row', 'Chest-Supported Dumbbell Row', 'Back', 'Dumbbell', ['upper-back'], ['trapezius', 'biceps', 'deltoids']),
  ex('one-arm-dumbbell-row', 'One-Arm Dumbbell Row', 'Back', 'Dumbbell', ['upper-back'], ['biceps', 'trapezius', 'forearm']),
  ex('seated-cable-row', 'Seated Cable Row', 'Back', 'Cable', ['upper-back'], ['trapezius', 'biceps', 'forearm']),
  ex('barbell-row', 'Barbell Row', 'Back', 'Barbell', ['upper-back'], ['trapezius', 'biceps', 'lower-back']),
  ex('t-bar-row', 'T-Bar Row', 'Back', 'Barbell', ['upper-back'], ['trapezius', 'biceps', 'lower-back']),
  ex('inverted-row', 'Inverted Row', 'Back', 'Bodyweight', ['upper-back'], ['biceps', 'trapezius'], true),
  ex('straight-arm-pulldown', 'Straight-Arm Pulldown', 'Back', 'Cable', ['upper-back'], ['triceps']),
  ex('face-pull', 'Face Pull', 'Back', 'Cable', ['deltoids'], ['trapezius', 'upper-back']),
  ex('barbell-shrug', 'Barbell Shrug', 'Back', 'Barbell', ['trapezius'], ['forearm']),
  ex('dumbbell-shrug', 'Dumbbell Shrug', 'Back', 'Dumbbell', ['trapezius'], ['forearm']),
  ex('back-extension', 'Back Extension', 'Back', 'Bodyweight', ['lower-back'], ['gluteal', 'hamstring'], true),

  // ── Shoulders ───────────────────────────────────────────
  ex('dumbbell-overhead-press', 'Dumbbell Overhead Press', 'Shoulders', 'Dumbbell', ['deltoids'], ['triceps', 'trapezius']),
  ex('barbell-overhead-press', 'Barbell Overhead Press', 'Shoulders', 'Barbell', ['deltoids'], ['triceps', 'trapezius']),
  ex('machine-shoulder-press', 'Machine Shoulder Press', 'Shoulders', 'Machine', ['deltoids'], ['triceps']),
  ex('arnold-press', 'Arnold Press', 'Shoulders', 'Dumbbell', ['deltoids'], ['triceps']),
  ex('dumbbell-lateral-raise', 'Dumbbell Lateral Raise', 'Shoulders', 'Dumbbell', ['deltoids'], ['trapezius']),
  ex('cable-lateral-raise', 'Cable Lateral Raise', 'Shoulders', 'Cable', ['deltoids'], ['trapezius']),
  ex('rear-delt-fly', 'Rear Delt Fly', 'Shoulders', 'Dumbbell', ['deltoids'], ['upper-back', 'trapezius']),
  ex('front-raise', 'Dumbbell Front Raise', 'Shoulders', 'Dumbbell', ['deltoids'], ['chest']),
  ex('upright-row', 'Upright Row', 'Shoulders', 'Barbell', ['deltoids', 'trapezius'], ['biceps']),

  // ── Biceps & Forearms ───────────────────────────────────
  ex('seated-zottman-curl', 'Seated Zottman Curl', 'Arms', 'Dumbbell', ['biceps', 'forearm']),
  ex('incline-bench-dumbbell-preacher-curl', 'Incline-Bench Dumbbell Preacher Curl', 'Arms', 'Dumbbell', ['biceps'], ['forearm']),
  ex('incline-drag-curl', 'Incline Drag Curl', 'Arms', 'Dumbbell', ['biceps'], ['forearm']),
  ex('hammer-curl', 'Hammer Curl', 'Arms', 'Dumbbell', ['biceps', 'forearm']),
  ex('alternating-dumbbell-curl', 'Alternating Dumbbell Curl', 'Arms', 'Dumbbell', ['biceps'], ['forearm']),
  ex('incline-dumbbell-curl', 'Incline Dumbbell Curl', 'Arms', 'Dumbbell', ['biceps'], ['forearm']),
  ex('concentration-curl', 'Concentration Curl', 'Arms', 'Dumbbell', ['biceps']),
  ex('barbell-curl', 'Barbell Curl', 'Arms', 'Barbell', ['biceps'], ['forearm']),
  ex('ez-bar-preacher-curl', 'EZ-Bar Preacher Curl', 'Arms', 'Barbell', ['biceps'], ['forearm']),
  ex('cable-curl', 'Cable Curl', 'Arms', 'Cable', ['biceps'], ['forearm']),
  ex('reverse-curl', 'Reverse Curl', 'Arms', 'Barbell', ['forearm'], ['biceps']),
  ex('wrist-curl', 'Wrist Curl', 'Arms', 'Dumbbell', ['forearm']),

  // ── Triceps ─────────────────────────────────────────────
  ex('triceps-rope-pushdown', 'Triceps Rope Pushdown', 'Arms', 'Cable', ['triceps']),
  ex('overhead-dumbbell-triceps-extension', 'Overhead Dumbbell Triceps Extension', 'Arms', 'Dumbbell', ['triceps']),
  ex('overhead-cable-triceps-extension', 'Overhead Cable Triceps Extension', 'Arms', 'Cable', ['triceps']),
  ex('skull-crusher', 'Skull Crusher', 'Arms', 'Barbell', ['triceps']),
  ex('close-grip-bench-press', 'Close-Grip Bench Press', 'Arms', 'Barbell', ['triceps', 'chest'], ['deltoids']),
  ex('bench-dip', 'Bench Dip', 'Arms', 'Bodyweight', ['triceps'], ['chest', 'deltoids'], true),

  // ── Legs ────────────────────────────────────────────────
  ex('barbell-deadlift', 'Barbell Deadlift', 'Legs', 'Barbell', ['gluteal', 'lower-back', 'hamstring'], ['quadriceps', 'adductors', 'trapezius', 'forearm']),
  ex('romanian-deadlift', 'Romanian Deadlift', 'Legs', 'Barbell', ['hamstring', 'gluteal'], ['lower-back', 'adductors', 'forearm']),
  ex('good-morning', 'Good Morning', 'Legs', 'Barbell', ['hamstring', 'lower-back'], ['gluteal']),
  ex('back-squat', 'Back Squat', 'Legs', 'Barbell', ['quadriceps', 'gluteal'], ['adductors', 'lower-back']),
  ex('front-squat', 'Front Squat', 'Legs', 'Barbell', ['quadriceps'], ['gluteal', 'adductors', 'abs']),
  ex('goblet-squat', 'Goblet Squat', 'Legs', 'Dumbbell', ['quadriceps', 'gluteal'], ['adductors', 'abs']),
  ex('hack-squat', 'Hack Squat', 'Legs', 'Machine', ['quadriceps'], ['gluteal', 'adductors']),
  ex('bulgarian-split-squat', 'Bulgarian Split Squat', 'Legs', 'Dumbbell', ['quadriceps', 'gluteal'], ['adductors', 'hamstring']),
  ex('walking-lunge', 'Walking Lunge', 'Legs', 'Dumbbell', ['quadriceps', 'gluteal'], ['adductors', 'hamstring']),
  ex('step-up', 'Dumbbell Step-Up', 'Legs', 'Dumbbell', ['quadriceps', 'gluteal'], ['hamstring']),
  ex('leg-press', 'Leg Press', 'Legs', 'Machine', ['quadriceps'], ['gluteal', 'adductors']),
  ex('leg-extension', 'Leg Extension', 'Legs', 'Machine', ['quadriceps']),
  ex('lying-leg-curl', 'Lying Leg Curl', 'Legs', 'Machine', ['hamstring'], ['calves']),
  ex('seated-leg-curl', 'Seated Leg Curl', 'Legs', 'Machine', ['hamstring'], ['calves']),
  ex('hip-thrust', 'Hip Thrust', 'Legs', 'Barbell', ['gluteal'], ['hamstring', 'adductors']),
  ex('glute-bridge', 'Glute Bridge', 'Legs', 'Bodyweight', ['gluteal'], ['hamstring'], true),
  ex('kettlebell-swing', 'Kettlebell Swing', 'Legs', 'Kettlebell', ['gluteal', 'hamstring'], ['lower-back', 'abs', 'forearm']),
  ex('hip-adduction', 'Hip Adduction Machine', 'Legs', 'Machine', ['adductors']),
  ex('standing-calf-raise', 'Standing Calf Raise', 'Legs', 'Machine', ['calves']),
  ex('seated-calf-raise', 'Seated Calf Raise', 'Legs', 'Machine', ['calves']),

  // ── Core ────────────────────────────────────────────────
  ex('plank', 'Plank', 'Core', 'Bodyweight', ['abs'], ['obliques'], true),
  ex('side-plank', 'Side Plank', 'Core', 'Bodyweight', ['obliques'], ['abs'], true),
  ex('hanging-leg-raise', 'Hanging Leg Raise', 'Core', 'Bodyweight', ['abs'], ['obliques', 'forearm'], true),
  ex('cable-crunch', 'Cable Crunch', 'Core', 'Cable', ['abs'], ['obliques']),
  ex('crunch', 'Crunch', 'Core', 'Bodyweight', ['abs'], [], true),
  ex('ab-wheel-rollout', 'Ab Wheel Rollout', 'Core', 'Other', ['abs'], ['obliques'], true),
  ex('russian-twist', 'Russian Twist', 'Core', 'Bodyweight', ['obliques'], ['abs'], true),
  ex('pallof-press', 'Pallof Press', 'Core', 'Cable', ['obliques'], ['abs']),
];

export const EXERCISE_MAP: Record<string, Exercise> = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
