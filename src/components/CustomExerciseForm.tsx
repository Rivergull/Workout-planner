import { useState } from 'react';
import type { LevelMap } from '../lib/heatmap';
import { uid } from '../lib/util';
import { EQUIPMENT, MUSCLE_LABELS, type Equipment, type Exercise, type Muscle } from '../types';
import { BodyMap } from './BodyMap';
import { RoleLegend } from './HeatLegend';

type Role = 'primary' | 'secondary';

interface Props {
  onSave: (ex: Exercise) => void;
  onCancel: () => void;
}

export function CustomExerciseForm({ onSave, onCancel }: Props) {
  const [name, setName] = useState('');
  const [equipment, setEquipment] = useState<Equipment>('Dumbbell');
  const [bodyweight, setBodyweight] = useState(false);
  const [roles, setRoles] = useState<Partial<Record<Muscle, Role>>>({});

  const cycle = (m: Muscle) =>
    setRoles((r) => {
      const next = { ...r };
      if (!r[m]) next[m] = 'primary';
      else if (r[m] === 'primary') next[m] = 'secondary';
      else delete next[m];
      return next;
    });

  const levels: LevelMap = {};
  (Object.keys(roles) as Muscle[]).forEach((m) => (levels[m] = roles[m] === 'primary' ? 4 : 2));
  const primary = (Object.keys(roles) as Muscle[]).filter((m) => roles[m] === 'primary');
  const secondary = (Object.keys(roles) as Muscle[]).filter((m) => roles[m] === 'secondary');
  const valid = name.trim().length > 0 && primary.length > 0;

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        onSave({
          id: 'custom-' + uid(),
          name: name.trim(),
          equipment,
          category: 'Custom',
          primaryMuscles: primary,
          secondaryMuscles: secondary,
          bodyweight,
          custom: true,
        });
      }}
    >
      <label className="field">
        <span className="field-label">Name</span>
        <input className="input" value={name} maxLength={80} autoFocus placeholder="e.g. Spider Curl" onChange={(e) => setName(e.target.value)} />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="field">
          <span className="field-label">Equipment</span>
          <select className="input" value={equipment} onChange={(e) => setEquipment(e.target.value as Equipment)}>
            {EQUIPMENT.map((q) => (
              <option key={q}>{q}</option>
            ))}
          </select>
        </label>
        <label className="flex items-end gap-2 pb-2.5 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-red-600" checked={bodyweight} onChange={(e) => setBodyweight(e.target.checked)} />
          Bodyweight lift
        </label>
      </div>

      <div>
        <p className="field-label">Tap muscles: Off → Primary → Secondary</p>
        <div className="rounded-xl bg-neutral-50 p-3 dark:bg-neutral-800/50">
          <BodyMap levels={levels} onMuscleClick={cycle} />
          <RoleLegend />
        </div>
        <p className="mt-2 text-xs text-neutral-500">
          <b>Primary:</b> {primary.map((m) => MUSCLE_LABELS[m]).join(', ') || '—'}
          <br />
          <b>Secondary:</b> {secondary.map((m) => MUSCLE_LABELS[m]).join(', ') || '—'}
        </p>
      </div>

      <div className="flex gap-2">
        <button type="button" className="btn btn-ghost flex-1" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary flex-1" disabled={!valid}>
          Save Exercise
        </button>
      </div>
      {!valid && <p className="text-center text-xs text-neutral-400">Enter a name and pick at least one primary muscle.</p>}
    </form>
  );
}
