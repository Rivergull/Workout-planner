import { ChevronLeft, ChevronRight, Copy, Dumbbell, MoreHorizontal, Pencil, Plus, Sparkles, Timer, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { starterRoutine } from '../data/starter';
import { computeStats, statsToLevels } from '../lib/heatmap';
import type { Actions, Lookup } from '../lib/store';
import { dayTime, fmtMin } from '../lib/util';
import type { AppData, Muscle } from '../types';
import { BodyMap } from './BodyMap';
import { ExerciseCard } from './ExerciseCard';
import { ExercisePicker } from './ExercisePicker';
import { HeatLegend } from './HeatLegend';
import { MuscleSheet } from './MuscleSheet';
import { Sheet } from './Sheet';

interface Props {
  data: AppData;
  lookup: Lookup;
  actions: Actions;
  activeDayId: string | null;
  setActiveDayId: (id: string | null) => void;
}

export function RoutineTab({ data, lookup, actions, activeDayId, setActiveDayId }: Props) {
  const { days, settings } = data;
  const day = days.find((d) => d.id === activeDayId) ?? days[0];
  const [pickerOpen, setPickerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [nameDialog, setNameDialog] = useState<{ mode: 'new' | 'rename'; value: string } | null>(null);
  const [inspect, setInspect] = useState<Muscle | null>(null);

  useEffect(() => {
    if (day && day.id !== activeDayId) setActiveDayId(day.id);
  }, [day, activeDayId, setActiveDayId]);

  const stats = useMemo(() => (day ? computeStats([day], lookup) : null), [day, lookup]);
  const levels = useMemo(() => (stats ? statsToLevels(stats, 'day') : {}), [stats]);
  const time = day ? dayTime(day, settings) : null;

  if (!data.onboarded || days.length === 0) {
    return (
      <Onboarding
        first={!data.onboarded}
        onStarter={() => {
          const s = starterRoutine();
          actions.addDays(s);
          setActiveDayId(s[0].id);
        }}
        onBlank={() => {
          actions.setOnboarded();
          setNameDialog({ mode: 'new', value: 'Day 1' });
        }}
        nameDialog={
          <NameDialog
            state={nameDialog}
            onClose={() => setNameDialog(null)}
            onSave={(name) => {
              setActiveDayId(actions.addDay(name));
              setNameDialog(null);
            }}
          />
        }
      />
    );
  }

  const idx = days.findIndex((d) => d.id === day.id);

  return (
    <div>
      {/* Day tabs */}
      <div className="no-scrollbar -mx-4 flex items-center gap-1.5 overflow-x-auto px-4 pb-1">
        {days.map((d) => (
          <button
            key={d.id}
            onClick={() => setActiveDayId(d.id)}
            className={`h-9 shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-medium transition ${
              d.id === day.id
                ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900'
                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700'
            }`}
          >
            {d.name}
          </button>
        ))}
        <button
          onClick={() => setNameDialog({ mode: 'new', value: `Day ${days.length + 1}` })}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-dashed border-neutral-300 text-neutral-500 hover:border-red-400 hover:text-red-600 dark:border-neutral-700"
          aria-label="Add workout day"
        >
          <Plus size={18} />
        </button>
      </div>

      {/* Day header */}
      <div className="mt-4 flex items-center gap-2">
        <h1 className="min-w-0 flex-1 truncate text-2xl font-bold tracking-tight">{day.name}</h1>
        <button className="icon-btn" onClick={() => setMenuOpen(true)} aria-label="Day options">
          <MoreHorizontal size={20} />
        </button>
      </div>

      <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
        <div className="space-y-4 lg:sticky lg:top-20">
          {/* Heatmap */}
          <section className="card p-4">
            <BodyMap levels={levels} onMuscleClick={setInspect} />
            <HeatLegend scope="day" />
            <p className="mt-1 text-center text-[11px] text-neutral-400">Tap a muscle to inspect</p>
          </section>

          {/* Time banner */}
          {time && (
            <section className="card flex items-center gap-4 p-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400">
                <Timer size={22} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium uppercase tracking-wide text-neutral-500">Total day time</div>
                <div className="text-2xl font-bold tabular-nums">{fmtMin(time.total)}</div>
              </div>
              <div className="text-right text-xs leading-5 text-neutral-500">
                <div>
                  Estimated <b className="tabular-nums text-neutral-700 dark:text-neutral-200">{fmtMin(time.estimated)}</b>
                </div>
                <div>
                  Recorded{' '}
                  <b className="tabular-nums text-neutral-700 dark:text-neutral-200">
                    {time.recordedCount ? fmtMin(time.recorded) : '—'}
                  </b>{' '}
                  <span className="text-neutral-400">
                    ({time.recordedCount}/{time.count})
                  </span>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Exercises */}
        <section className="space-y-3">
          {day.exercises.length === 0 && (
            <div className="card flex flex-col items-center p-8 text-center">
              <Dumbbell className="text-neutral-300 dark:text-neutral-600" size={36} />
              <p className="mt-2 font-medium">No exercises yet</p>
              <p className="text-sm text-neutral-500">Add exercises to see your muscle coverage.</p>
            </div>
          )}
          {day.exercises.map((re, i) => (
            <ExerciseCard
              key={re.uid}
              re={re}
              ex={lookup(re.exerciseId)}
              index={i}
              count={day.exercises.length}
              settings={settings}
              onChange={(patch) => actions.updateExercise(day.id, re.uid, patch)}
              onMove={(dir) => actions.moveExercise(day.id, re.uid, dir)}
              onRemove={() => actions.removeExercise(day.id, re.uid)}
            />
          ))}
          <button className="btn btn-primary w-full" onClick={() => setPickerOpen(true)}>
            <Plus size={18} /> Add Exercise
          </button>
        </section>
      </div>

      <ExercisePicker
        open={pickerOpen}
        dayName={day.name}
        customExercises={data.customExercises}
        onClose={() => setPickerOpen(false)}
        onAdd={(ex) => actions.addExercise(day.id, ex)}
        onCreateCustom={actions.addCustomExercise}
        onDeleteCustom={actions.deleteCustomExercise}
      />

      <MuscleSheet stat={inspect && stats ? stats[inspect] : null} scope="day" onClose={() => setInspect(null)} />

      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title={day.name}>
        <div className="grid gap-1">
          <MenuItem
            icon={<Pencil size={18} />}
            label="Rename"
            onClick={() => {
              setMenuOpen(false);
              setNameDialog({ mode: 'rename', value: day.name });
            }}
          />
          <MenuItem
            icon={<Copy size={18} />}
            label="Duplicate"
            onClick={() => {
              setActiveDayId(actions.duplicateDay(day.id));
              setMenuOpen(false);
            }}
          />
          <MenuItem icon={<ChevronLeft size={18} />} label="Move earlier" disabled={idx === 0} onClick={() => actions.moveDay(day.id, -1)} />
          <MenuItem
            icon={<ChevronRight size={18} />}
            label="Move later"
            disabled={idx === days.length - 1}
            onClick={() => actions.moveDay(day.id, 1)}
          />
          <MenuItem
            icon={<Trash2 size={18} />}
            label="Delete day"
            danger
            onClick={() => {
              if (confirm(`Delete "${day.name}" and its ${day.exercises.length} exercises?`)) {
                const next = days[idx + 1] ?? days[idx - 1];
                actions.deleteDay(day.id);
                setActiveDayId(next?.id ?? null);
                setMenuOpen(false);
              }
            }}
          />
        </div>
      </Sheet>

      <NameDialog
        state={nameDialog}
        onClose={() => setNameDialog(null)}
        onSave={(name) => {
          if (nameDialog?.mode === 'rename') actions.renameDay(day.id, name);
          else setActiveDayId(actions.addDay(name));
          setNameDialog(null);
        }}
      />
    </div>
  );
}

function MenuItem(props: { icon: ReactNode; label: string; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      disabled={props.disabled}
      onClick={props.onClick}
      className={`flex h-12 items-center gap-3 rounded-xl px-3 text-left font-medium transition hover:bg-neutral-100 disabled:opacity-40 dark:hover:bg-neutral-800 ${
        props.danger ? 'text-red-600 dark:text-red-400' : ''
      }`}
    >
      {props.icon}
      {props.label}
    </button>
  );
}

function NameDialog({
  state,
  onClose,
  onSave,
}: {
  state: { mode: 'new' | 'rename'; value: string } | null;
  onClose: () => void;
  onSave: (name: string) => void;
}) {
  const [value, setValue] = useState('');
  useEffect(() => {
    if (state) setValue(state.value);
  }, [state]);
  return (
    <Sheet open={!!state} onClose={onClose} title={state?.mode === 'rename' ? 'Rename day' : 'New workout day'}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (value.trim()) onSave(value.trim().slice(0, 40));
        }}
        className="space-y-3"
      >
        <input
          className="input"
          autoFocus
          value={value}
          maxLength={40}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => setValue(e.target.value)}
          placeholder="e.g. Upper Body"
        />
        <div className="flex flex-wrap gap-1.5">
          {['Upper Body', 'Lower Body', 'Push', 'Pull', 'Legs', 'Full Body', 'Arms'].map((s) => (
            <button key={s} type="button" className="tag tag-secondary h-7 px-2.5" onClick={() => setValue(s)}>
              {s}
            </button>
          ))}
        </div>
        <button className="btn btn-primary w-full" disabled={!value.trim()}>
          {state?.mode === 'rename' ? 'Save' : 'Create day'}
        </button>
      </form>
    </Sheet>
  );
}

function Onboarding({
  first,
  onStarter,
  onBlank,
  nameDialog,
}: {
  first: boolean;
  onStarter: () => void;
  onBlank: () => void;
  nameDialog: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-md py-6 text-center">
      <div className="mx-auto max-w-[260px] opacity-90">
        <BodyMap levels={{ chest: 4, deltoids: 2, biceps: 3, quadriceps: 4, gluteal: 4, 'upper-back': 3, hamstring: 2, abs: 1, triceps: 2 }} labels={false} />
      </div>
      <h1 className="mt-6 text-2xl font-bold tracking-tight">{first ? 'Plan your routine' : 'No workout days'}</h1>
      <p className="mt-2 text-sm text-neutral-500">
        Organise your workout days, see how every exercise stacks onto your muscles, and keep your current weights, sets and
        times up to date. Everything stays private on this device.
      </p>
      <div className="mt-6 grid gap-2">
        <button className="btn btn-primary" onClick={onStarter}>
          <Sparkles size={18} /> Load Starter 2-Day Upper/Lower Routine
        </button>
        <button className="btn btn-ghost" onClick={onBlank}>
          <Plus size={18} /> Start Blank
        </button>
      </div>
      {nameDialog}
    </div>
  );
}
