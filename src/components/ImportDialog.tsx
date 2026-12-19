import { Download } from 'lucide-react';
import type { SharePayload } from '../lib/share';
import type { Lookup } from '../lib/store';
import { Sheet } from './Sheet';

interface Props {
  payload: SharePayload | null;
  hasExisting: boolean;
  lookup: Lookup;
  onImport: (mode: 'add' | 'replace') => void;
  onClose: () => void;
}

export function ImportDialog({ payload, hasExisting, lookup, onImport, onClose }: Props) {
  const customNames = new Map(payload?.customExercises.map((c) => [c.id, c.name]));
  return (
    <Sheet
      open={!!payload}
      onClose={onClose}
      title={
        <span className="inline-flex items-center gap-2">
          <Download size={18} /> Import shared routine
        </span>
      }
    >
      {payload && (
        <div>
          <p className="text-sm text-neutral-500">
            Someone shared a routine with {payload.days.length} day{payload.days.length === 1 ? '' : 's'}. It will be saved
            privately on this device.
          </p>
          <ul className="mt-3 space-y-2">
            {payload.days.map((d, i) => (
              <li key={i} className="rounded-xl bg-neutral-50 p-3 dark:bg-neutral-800/60">
                <div className="font-medium">{d.name}</div>
                <div className="mt-0.5 line-clamp-2 text-xs text-neutral-500">
                  {(d.exercises || [])
                    .map((e) => lookup(e.exerciseId)?.name ?? customNames.get(e.exerciseId) ?? 'Unknown')
                    .join(' · ') || 'No exercises'}
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-5 grid gap-2">
            <button className="btn btn-primary" onClick={() => onImport('add')}>
              {hasExisting ? 'Add as new days' : 'Import routine'}
            </button>
            {hasExisting && (
              <button className="btn btn-danger" onClick={() => onImport('replace')}>
                Replace my routine
              </button>
            )}
            <button className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </Sheet>
  );
}
