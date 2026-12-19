import { levelFor, LEVEL_NAMES, type MuscleStat, type Scope } from '../lib/heatmap';
import { fmtNum } from '../lib/util';
import { MUSCLE_LABELS } from '../types';
import { RAMP } from './BodyMap';
import { Sheet } from './Sheet';
import { useIsDark } from './ThemeContext';

interface Props {
  stat: MuscleStat | null;
  scope: Scope;
  onClose: () => void;
}

export function MuscleSheet({ stat, scope, onClose }: Props) {
  const dark = useIsDark();
  const ramp = RAMP[dark ? 'dark' : 'light'];
  const lvl = stat ? levelFor(stat.effective, scope) : 0;
  return (
    <Sheet open={!!stat} onClose={onClose} title={stat ? MUSCLE_LABELS[stat.muscle] : ''}>
      {stat && (
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums">{fmtNum(stat.effective)}</span>
            <span className="text-sm text-neutral-500">effective sets {scope === 'week' ? 'per week' : 'this day'}</span>
          </div>
          {lvl > 0 && (
            <span
              className="mt-2 inline-block rounded-full px-2 py-0.5 text-xs font-medium text-white"
              style={{ background: ramp[lvl - 1], color: lvl <= 2 ? '#3b0d0c' : '#fff' }}
            >
              {LEVEL_NAMES[lvl - 1]}
            </span>
          )}
          {stat.contributions.length === 0 ? (
            <p className="mt-4 text-sm text-neutral-500">No exercises target this muscle yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-neutral-100 dark:divide-neutral-800">
              {stat.contributions.map((c, i) => (
                <li key={i} className="flex items-center gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{c.exerciseName}</div>
                    <div className="text-xs text-neutral-500">
                      {scope === 'week' && <>{c.dayName} · </>}
                      {c.sets} sets
                    </div>
                  </div>
                  <span className={`tag ${c.role === 'Primary' ? 'tag-primary' : 'tag-secondary'}`}>{c.role}</span>
                  <span className="w-10 text-right text-sm tabular-nums text-neutral-600 dark:text-neutral-300">
                    +{fmtNum(c.effective)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-[11px] text-neutral-400">Effective sets = primary × 1.0 × sets + secondary × 0.5 × sets</p>
        </div>
      )}
    </Sheet>
  );
}
