import { ArrowLeft, Check, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { EXERCISES } from '../data/exercises';
import { exerciseLevels } from '../lib/heatmap';
import { EQUIPMENT, MUSCLE_LABELS, MUSCLES, type Equipment, type Exercise, type Muscle } from '../types';
import { BodyMap } from './BodyMap';
import { CustomExerciseForm } from './CustomExerciseForm';
import { RoleLegend } from './HeatLegend';
import { Sheet } from './Sheet';

interface Props {
  open: boolean;
  dayName: string;
  customExercises: Exercise[];
  onClose: () => void;
  onAdd: (ex: Exercise) => void;
  onCreateCustom: (ex: Exercise) => void;
  onDeleteCustom: (id: string) => void;
}

type Mode = { kind: 'list' } | { kind: 'preview'; ex: Exercise } | { kind: 'custom' };

export function ExercisePicker({ open, dayName, customExercises, onClose, onAdd, onCreateCustom, onDeleteCustom }: Props) {
  const [mode, setMode] = useState<Mode>({ kind: 'list' });
  const [q, setQ] = useState('');
  const [muscle, setMuscle] = useState<Muscle | null>(null);
  const [equip, setEquip] = useState<Equipment | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (open) setMode({ kind: 'list' });
  }, [open]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(t);
  }, [toast]);

  const all = useMemo(() => [...customExercises, ...EXERCISES], [customExercises]);
  const filtered = useMemo(() => {
    const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return all.filter((e) => {
      if (muscle && !e.primaryMuscles.includes(muscle)) return false;
      if (equip && e.equipment !== equip) return false;
      const hay = `${e.name} ${e.equipment} ${e.primaryMuscles.map((m) => MUSCLE_LABELS[m]).join(' ')}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [all, q, muscle, equip]);

  const add = (ex: Exercise) => {
    onAdd(ex);
    setToast(`Added ${ex.name}`);
    setMode({ kind: 'list' });
  };

  const title =
    mode.kind === 'list' ? (
      <span>
        Add to <span className="text-red-600 dark:text-red-400">{dayName}</span>
      </span>
    ) : (
      <button className="-ml-1 inline-flex items-center gap-1 text-base font-semibold" onClick={() => setMode({ kind: 'list' })}>
        <ArrowLeft size={18} /> {mode.kind === 'custom' ? 'Custom Exercise' : 'Back'}
      </button>
    );

  return (
    <Sheet open={open} onClose={onClose} title={title} tall>
      {mode.kind === 'custom' && (
        <CustomExerciseForm
          onCancel={() => setMode({ kind: 'list' })}
          onSave={(ex) => {
            onCreateCustom(ex);
            setMode({ kind: 'preview', ex });
          }}
        />
      )}

      {mode.kind === 'preview' && (
        <div>
          <div className="flex items-start gap-2">
            <div className="flex-1">
              <h2 className="text-xl font-bold leading-tight">{mode.ex.name}</h2>
              <p className="mt-0.5 text-sm text-neutral-500">
                {mode.ex.equipment} · {mode.ex.category}
              </p>
            </div>
            {mode.ex.custom && (
              <button
                className="icon-btn hover:text-red-600"
                aria-label="Delete custom exercise"
                onClick={() => {
                  if (confirm(`Delete custom exercise "${mode.ex.name}"? It will also be removed from your days.`)) {
                    onDeleteCustom(mode.ex.id);
                    setMode({ kind: 'list' });
                  }
                }}
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
          <div className="mt-4 rounded-xl bg-neutral-50 p-3 dark:bg-neutral-800/50">
            <BodyMap levels={exerciseLevels(mode.ex.primaryMuscles, mode.ex.secondaryMuscles)} />
            <RoleLegend />
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="field-label">Primary</dt>
              <dd className="flex flex-wrap gap-1">
                {mode.ex.primaryMuscles.map((m) => (
                  <span key={m} className="tag tag-primary">{MUSCLE_LABELS[m]}</span>
                ))}
              </dd>
            </div>
            <div>
              <dt className="field-label">Secondary</dt>
              <dd className="flex flex-wrap gap-1">
                {mode.ex.secondaryMuscles.length
                  ? mode.ex.secondaryMuscles.map((m) => (
                      <span key={m} className="tag tag-secondary">{MUSCLE_LABELS[m]}</span>
                    ))
                  : <span className="text-neutral-400">—</span>}
              </dd>
            </div>
          </dl>
          <button className="btn btn-primary mt-6 w-full" onClick={() => add(mode.ex)}>
            <Plus size={18} /> Add to {dayName}
          </button>
        </div>
      )}

      {mode.kind === 'list' && (
        <div>
          <div className="sticky top-0 z-10 -mx-4 bg-white px-4 pb-2 dark:bg-neutral-900">
            <div className="relative">
              <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                className="input pl-9"
                placeholder="Search exercises"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                type="search"
              />
            </div>
            <div className="no-scrollbar -mx-4 mt-2 flex gap-1.5 overflow-x-auto px-4">
              <Chip active={!muscle} onClick={() => setMuscle(null)}>All muscles</Chip>
              {MUSCLES.map((m) => (
                <Chip key={m} active={muscle === m} onClick={() => setMuscle(muscle === m ? null : m)}>
                  {MUSCLE_LABELS[m]}
                </Chip>
              ))}
            </div>
            <div className="no-scrollbar -mx-4 mt-1.5 flex gap-1.5 overflow-x-auto px-4">
              <Chip active={!equip} onClick={() => setEquip(null)}>All equipment</Chip>
              {EQUIPMENT.map((e) => (
                <Chip key={e} active={equip === e} onClick={() => setEquip(equip === e ? null : e)}>
                  {e}
                </Chip>
              ))}
            </div>
          </div>

          <button
            className="mt-1 flex w-full items-center gap-3 rounded-xl border border-dashed border-neutral-300 p-3 text-left text-sm font-medium text-neutral-600 hover:border-red-400 hover:text-red-600 dark:border-neutral-700 dark:text-neutral-300"
            onClick={() => setMode({ kind: 'custom' })}
          >
            <Plus size={18} /> Add Custom Exercise
          </button>

          <ul className="mt-2 divide-y divide-neutral-100 dark:divide-neutral-800">
            {filtered.map((e) => (
              <li key={e.id}>
                <button className="flex w-full items-center gap-3 py-3 text-left" onClick={() => setMode({ kind: 'preview', ex: e })}>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">
                      {e.name}
                      {e.custom && <span className="tag tag-secondary ml-2 align-middle">Custom</span>}
                    </div>
                    <div className="truncate text-xs text-neutral-500">
                      {e.equipment} · {e.primaryMuscles.map((m) => MUSCLE_LABELS[m]).join(', ')}
                    </div>
                  </div>
                  <span
                    role="button"
                    aria-label={`Quick add ${e.name}`}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      add(e);
                    }}
                  >
                    <Plus size={18} />
                  </span>
                </button>
              </li>
            ))}
            {filtered.length === 0 && <li className="py-10 text-center text-sm text-neutral-500">No exercises match.</li>}
          </ul>
        </div>
      )}

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-8 z-[60] flex justify-center">
          <div className="flex items-center gap-2 rounded-full bg-neutral-900 px-4 py-2 text-sm text-white shadow-lg dark:bg-white dark:text-neutral-900">
            <Check size={16} /> {toast}
          </div>
        </div>
      )}
    </Sheet>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`h-8 shrink-0 whitespace-nowrap rounded-full border px-3 text-xs font-medium transition ${
        active
          ? 'border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900'
          : 'border-neutral-200 text-neutral-600 hover:border-neutral-400 dark:border-neutral-700 dark:text-neutral-300'
      }`}
    >
      {children}
    </button>
  );
}
