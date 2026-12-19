import { LEVEL_NAMES, THRESHOLDS, type Scope } from '../lib/heatmap';
import { RAMP } from './BodyMap';
import { useIsDark } from './ThemeContext';

export function HeatLegend({ scope }: { scope: Scope }) {
  const dark = useIsDark();
  const ramp = RAMP[dark ? 'dark' : 'light'];
  const [a, b, c] = THRESHOLDS[scope];
  const ranges = [`<${a}`, `${a}–${b}`, `${b}–${c}`, `${c}+`];
  return (
    <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-neutral-500 dark:text-neutral-400">
      {LEVEL_NAMES.map((n, i) => (
        <span key={n} className="inline-flex items-center gap-1.5" title={`${ranges[i]} effective sets`}>
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: ramp[i] }} />
          {n}
          <span className="text-neutral-400 dark:text-neutral-500">{ranges[i]}</span>
        </span>
      ))}
    </div>
  );
}

export function RoleLegend() {
  const dark = useIsDark();
  const ramp = RAMP[dark ? 'dark' : 'light'];
  return (
    <div className="mt-2 flex items-center justify-center gap-4 text-[11px] text-neutral-500 dark:text-neutral-400">
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-sm" style={{ background: ramp[3] }} /> Primary
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-sm" style={{ background: ramp[1] }} /> Secondary
      </span>
    </div>
  );
}
