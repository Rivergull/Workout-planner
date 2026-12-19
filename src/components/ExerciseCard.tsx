import { ChevronDown, ChevronUp, Pause, Play, RotateCcw, Save, Timer, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useStopwatch } from '../lib/stopwatch';
import { autoEstimateMin, clampInt, fmtClock, fmtNum, kgToUnit, unitToKg } from '../lib/util';
import { MUSCLE_LABELS, type Exercise, type RoutineExercise, type Settings } from '../types';
import { NumberField } from './NumberField';

interface Props {
  re: RoutineExercise;
  ex: Exercise | undefined;
  index: number;
  count: number;
  settings: Settings;
  onChange: (patch: Partial<RoutineExercise>) => void;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
}

export function ExerciseCard({ re, ex, index, count, settings, onChange, onMove, onRemove }: Props) {
  const unit = settings.unit;
  const sw = useStopwatch(re.uid);
  const [confirmDel, setConfirmDel] = useState(false);
  const auto = autoEstimateMin(re.sets, settings);

  const name = ex?.name ?? 'Unknown exercise';
  const muscles = ex ? ex.primaryMuscles.map((m) => MUSCLE_LABELS[m]).join(', ') : '';

  return (
    <article className="card p-3.5 sm:p-4">
      <header className="flex items-start gap-2">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-xs font-semibold text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
          {index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold leading-snug">{name}</h3>
          <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
            {ex?.equipment}
            {muscles && <> · {muscles}</>}
          </p>
        </div>
        <div className="-mr-1.5 -mt-1 flex items-center">
          <button className="icon-btn" onClick={() => onMove(-1)} disabled={index === 0} aria-label="Move up">
            <ChevronUp size={18} />
          </button>
          <button className="icon-btn" onClick={() => onMove(1)} disabled={index === count - 1} aria-label="Move down">
            <ChevronDown size={18} />
          </button>
          {confirmDel ? (
            <span className="ml-1 flex items-center gap-1">
              <button className="btn btn-danger h-8 px-2.5 text-xs" onClick={onRemove}>
                Remove
              </button>
              <button className="icon-btn" onClick={() => setConfirmDel(false)} aria-label="Cancel">
                <X size={16} />
              </button>
            </span>
          ) : (
            <button className="icon-btn hover:text-red-600" onClick={() => setConfirmDel(true)} aria-label="Remove exercise">
              <Trash2 size={17} />
            </button>
          )}
        </div>
      </header>

      <div className="mt-3 grid grid-cols-[4.2rem_1fr_1.4fr] gap-2">
        <label className="field">
          <span className="field-label">Sets</span>
          <NumberField
            integer
            className="input text-center"
            value={re.sets}
            onCommit={(v) => onChange({ sets: clampInt(v ?? 0, 0, 99) })}
            aria-label="Sets"
          />
        </label>
        <label className="field">
          <span className="field-label">Reps</span>
          <input
            className="input text-center"
            value={re.reps}
            maxLength={20}
            placeholder="8-12"
            onChange={(e) => onChange({ reps: e.target.value })}
            aria-label="Reps"
          />
        </label>
        <div className="field">
          <span className="field-label">Weight</span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => onChange({ bw: !re.bw })}
              className={`h-10 shrink-0 rounded-lg border px-2 text-xs font-semibold transition ${
                re.bw
                  ? 'border-red-600 bg-red-600 text-white'
                  : 'border-neutral-200 text-neutral-500 dark:border-neutral-700 dark:text-neutral-400'
              }`}
              aria-pressed={re.bw}
              title="Bodyweight"
            >
              BW
            </button>
            <div className="relative min-w-0 flex-1">
              {re.bw && (
                <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-xs text-neutral-400">+</span>
              )}
              <NumberField
                className={`input pr-8 text-right ${re.bw ? 'pl-5' : ''}`}
                value={re.weightKg == null ? null : Math.round(kgToUnit(re.weightKg, unit) * 100) / 100}
                placeholder={re.bw ? '0' : '—'}
                onCommit={(v) => onChange({ weightKg: v == null ? null : unitToKg(v, unit) })}
                aria-label={`Weight in ${unit}`}
              />
              <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs text-neutral-400">
                {unit}
              </span>
            </div>
          </div>
        </div>
      </div>

      <input
        className="input mt-2 text-sm"
        value={re.note}
        maxLength={140}
        placeholder="Note (e.g. 60° bench, slow lowering)"
        onChange={(e) => onChange({ note: e.target.value })}
        aria-label="Note"
      />

      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-neutral-100 pt-3 dark:border-neutral-800">
        <label className="field">
          <span className="field-label flex items-center gap-1">
            Est. min
            {re.estOverrideMin == null ? (
              <span className="text-neutral-400">· auto</span>
            ) : (
              <button
                type="button"
                className="text-red-600 hover:underline dark:text-red-400"
                onClick={() => onChange({ estOverrideMin: null })}
              >
                · reset
              </button>
            )}
          </span>
          <NumberField
            className="input"
            value={re.estOverrideMin}
            placeholder={fmtNum(Math.round(auto * 10) / 10)}
            onCommit={(v) => onChange({ estOverrideMin: v })}
            aria-label="Estimated minutes"
          />
        </label>
        <div className="field">
          <span className="field-label">Recorded min</span>
          <div className="flex gap-1.5">
            <NumberField
              className="input min-w-0 flex-1"
              value={re.recordedMin}
              placeholder="—"
              onCommit={(v) => onChange({ recordedMin: v })}
              aria-label="Recorded minutes"
            />
            {!sw.active && (
              <button type="button" className="btn btn-ghost h-10 w-10 shrink-0 p-0" onClick={sw.start} aria-label="Start stopwatch">
                <Timer size={18} />
              </button>
            )}
          </div>
        </div>
      </div>

      {sw.active && (
        <div className="mt-2 flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 dark:bg-red-950/40">
          <span className={`h-2 w-2 rounded-full ${sw.running ? 'animate-pulse bg-red-600' : 'bg-neutral-400'}`} />
          <span className="flex-1 font-mono text-lg font-semibold tabular-nums">{fmtClock(sw.ms)}</span>
          <button className="icon-btn" onClick={sw.running ? sw.pause : sw.start} aria-label={sw.running ? 'Pause' : 'Resume'}>
            {sw.running ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button className="icon-btn" onClick={sw.reset} aria-label="Reset stopwatch">
            <RotateCcw size={17} />
          </button>
          <button
            className="btn btn-primary h-9 px-3 text-sm"
            onClick={() => {
              onChange({ recordedMin: Math.max(0.1, Math.round((sw.ms / 60000) * 10) / 10) });
              sw.reset();
            }}
          >
            <Save size={15} /> Save
          </button>
        </div>
      )}
    </article>
  );
}
