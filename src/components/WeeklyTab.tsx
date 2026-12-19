import { CalendarRange } from 'lucide-react';
import { useMemo, useState } from 'react';
import { computeStats, levelFor, statsToLevels } from '../lib/heatmap';
import type { Lookup } from '../lib/store';
import { dayTime, fmtMin, fmtNum } from '../lib/util';
import { MUSCLE_LABELS, MUSCLES, type AppData, type Muscle } from '../types';
import { BodyMap, RAMP } from './BodyMap';
import { HeatLegend } from './HeatLegend';
import { MuscleSheet } from './MuscleSheet';
import { useIsDark } from './ThemeContext';

export function WeeklyTab({ data, lookup, onOpenDay }: { data: AppData; lookup: Lookup; onOpenDay: (id: string) => void }) {
  const dark = useIsDark();
  const ramp = RAMP[dark ? 'dark' : 'light'];
  const [inspect, setInspect] = useState<Muscle | null>(null);
  const stats = useMemo(() => computeStats(data.days, lookup), [data.days, lookup]);
  const levels = useMemo(() => statsToLevels(stats, 'week'), [stats]);
  const sorted = [...MUSCLES].sort((a, b) => stats[b].effective - stats[a].effective);
  const max = Math.max(1, ...MUSCLES.map((m) => stats[m].effective));
  const totalTime = data.days.reduce((s, d) => s + dayTime(d, data.settings).total, 0);
  const totalSets = data.days.reduce((s, d) => s + d.exercises.reduce((a, e) => a + e.sets, 0), 0);

  if (data.days.length === 0) {
    return (
      <div className="py-16 text-center">
        <CalendarRange className="mx-auto text-neutral-300 dark:text-neutral-600" size={40} />
        <p className="mt-3 font-medium">No workout days yet</p>
        <p className="text-sm text-neutral-500">Create days in the Routine tab to see your weekly coverage.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">Weekly Map</h1>
      <p className="text-sm text-neutral-500">
        {data.days.length} days · {totalSets} sets · {fmtMin(totalTime)}
      </p>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
        <section className="card p-4 lg:sticky lg:top-20">
          <BodyMap levels={levels} onMuscleClick={setInspect} />
          <HeatLegend scope="week" />
          <p className="mt-1 text-center text-[11px] text-neutral-400">Tap a muscle to inspect</p>
        </section>

        <div className="space-y-4">
          <section className="card p-4">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-neutral-500">Effective sets per muscle</h2>
            <ul>
              {sorted.map((m) => {
                const v = stats[m].effective;
                const lvl = levelFor(v, 'week');
                return (
                  <li key={m}>
                    <button className="flex w-full items-center gap-3 py-1.5 text-left" onClick={() => setInspect(m)}>
                      <span className={`w-32 shrink-0 truncate text-sm ${v ? '' : 'text-neutral-400'}`}>{MUSCLE_LABELS[m]}</span>
                      <span className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                        <span
                          className="block h-full rounded-full transition-all"
                          style={{ width: `${(v / max) * 100}%`, background: lvl ? ramp[lvl - 1] : 'transparent' }}
                        />
                      </span>
                      <span className="w-10 text-right text-sm tabular-nums text-neutral-600 dark:text-neutral-300">{fmtNum(v)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="card divide-y divide-neutral-100 dark:divide-neutral-800">
            {data.days.map((d) => {
              const t = dayTime(d, data.settings);
              return (
                <button key={d.id} onClick={() => onOpenDay(d.id)} className="flex w-full items-center gap-3 p-4 text-left">
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{d.name}</div>
                    <div className="text-xs text-neutral-500">
                      {d.exercises.length} exercises · {d.exercises.reduce((a, e) => a + e.sets, 0)} sets
                    </div>
                  </div>
                  <span className="text-sm tabular-nums text-neutral-500">{fmtMin(t.total)}</span>
                </button>
              );
            })}
          </section>
        </div>
      </div>

      <MuscleSheet stat={inspect ? stats[inspect] : null} scope="week" onClose={() => setInspect(null)} />
    </div>
  );
}
