import type { RoutineExercise, WorkoutDay } from '../types';
import { uid } from '../lib/util';
import { EXERCISE_MAP } from './exercises';

function item(exerciseId: string, sets: number, reps: string, note = ''): RoutineExercise {
  return {
    uid: uid(),
    exerciseId,
    sets,
    reps,
    weightKg: null,
    bw: !!EXERCISE_MAP[exerciseId]?.bodyweight,
    note,
    estOverrideMin: null,
    recordedMin: null,
  };
}

export function starterRoutine(): WorkoutDay[] {
  return [
    {
      id: uid(),
      name: 'Upper Body',
      exercises: [
        item('barbell-bench-press', 3, '6-8', 'Shoulder blades pinned, controlled descent'),
        item('chest-supported-dumbbell-row', 3, '8-12'),
        item('dumbbell-overhead-press', 3, '8-10'),
        item('lat-pulldown', 3, '10-12'),
        item('dumbbell-lateral-raise', 3, '12-15'),
        item('incline-drag-curl', 3, '10-12'),
        item('triceps-rope-pushdown', 3, '10-12'),
      ],
    },
    {
      id: uid(),
      name: 'Lower Body',
      exercises: [
        item('back-squat', 3, '5-8'),
        item('romanian-deadlift', 3, '8-10', 'Hinge, soft knees, feel the stretch'),
        item('bulgarian-split-squat', 3, '8-10'),
        item('lying-leg-curl', 3, '10-12'),
        item('standing-calf-raise', 4, '10-15'),
        item('hanging-leg-raise', 3, '10-15'),
      ],
    },
  ];
}
