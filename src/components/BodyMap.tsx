import Body, { type ExtendedBodyPart, type Slug } from '@mjcdev/react-body-highlighter';
import { useMemo } from 'react';
import type { LevelMap } from '../lib/heatmap';
import { MUSCLES, type Muscle } from '../types';
import { useIsDark } from './ThemeContext';

/** Clean red intensity ramp (Light → Very High), tuned per theme. */
export const RAMP = {
  light: ['#f7b4b0', '#ef7a72', '#d93a33', '#a3161a'],
  dark: ['#f3a6a1', '#ea6a62', '#dc2f2f', '#b0151b'],
};
const NEUTRAL = { light: '#c4c7cc', dark: '#4b4f57' };
const SILHOUETTE = { light: '#1f2023', dark: '#8a8f98' };
const OUTLINE = { light: '#1f2023', dark: '#8a8f98' };

const NON_MUSCLE: Slug[] = ['head', 'hair', 'neck', 'hands', 'feet', 'knees', 'ankles'];
const EXTRA_MUSCLE: Slug[] = ['tibialis'];

interface Props {
  levels: LevelMap;
  onMuscleClick?: (m: Muscle) => void;
  /** Highlighted with an outline ring (e.g. custom exercise editor). */
  className?: string;
  labels?: boolean;
}

export function BodyMap({ levels, onMuscleClick, className = '', labels = true }: Props) {
  const dark = useIsDark();
  const t = dark ? 'dark' : 'light';

  // Library colours array is 1-indexed by `intensity`:
  // 1 = neutral (unworked), 2 = silhouette, 3..6 = level 1..4.
  const colors = useMemo(() => [NEUTRAL[t], SILHOUETTE[t], ...RAMP[t]], [t]);

  const data = useMemo<ExtendedBodyPart[]>(() => {
    const parts: ExtendedBodyPart[] = MUSCLES.map((m) => {
      const lvl = levels[m] ?? 0;
      return { slug: m as Slug, intensity: lvl > 0 ? lvl + 2 : 1 };
    });
    EXTRA_MUSCLE.forEach((s) => parts.push({ slug: s, intensity: 1 }));
    NON_MUSCLE.forEach((s) => parts.push({ slug: s, intensity: 2 }));
    return parts;
  }, [levels]);

  const handle = (b: ExtendedBodyPart) => {
    if (b.slug && (MUSCLES as readonly string[]).includes(b.slug)) onMuscleClick?.(b.slug as Muscle);
  };

  return (
    <div className={`grid grid-cols-2 gap-2 sm:gap-6 ${onMuscleClick ? '' : 'body-static'} ${className}`}>
      {(['front', 'back'] as const).map((side) => (
        <figure key={side} className="flex flex-col items-center">
          <div className="body-svg w-full max-w-[220px]">
            <Body
              data={data}
              colors={colors}
              side={side}
              gender="male"
              border={OUTLINE[t]}
              onBodyPartClick={handle}
            />
          </div>
          {labels && (
            <figcaption className="mt-1 text-[11px] font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
              {side}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}
