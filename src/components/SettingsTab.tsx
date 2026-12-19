import { Check, ClipboardCopy, Download, Link2, Monitor, Moon, Share2, ShieldCheck, Sun, Trash2, Upload } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { buildShareUrl } from '../lib/share';
import { emptyData, sanitizeData, type Actions } from '../lib/store';
import { autoEstimateMin, fmtNum } from '../lib/util';
import type { AppData, ThemePref } from '../types';
import { NumberField } from './NumberField';
import { Sheet } from './Sheet';

interface Props {
  data: AppData;
  actions: Actions;
  theme: ThemePref;
  setTheme: (t: ThemePref) => void;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

export function SettingsTab({ data, actions, theme, setTheme }: Props) {
  const s = data.settings;
  const fileRef = useRef<HTMLInputElement>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [paste, setPaste] = useState('');
  const [includeStats, setIncludeStats] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  const notify = (msg: string) => {
    setFlash(msg);
    setTimeout(() => setFlash(null), 2000);
  };

  const json = () => JSON.stringify(data, null, 2);

  const importJson = (text: string) => {
    try {
      const parsed = JSON.parse(text);
      const next = sanitizeData(parsed);
      if (!Array.isArray(parsed?.days)) throw new Error('No days found');
      if (!confirm(`Replace your current data with this backup (${next.days.length} days)?`)) return false;
      actions.replaceAll({ ...next, onboarded: true });
      notify('Backup imported');
      return true;
    } catch {
      alert("That doesn't look like a valid Workout Planner backup.");
      return false;
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Settings</h1>

      <Section title="Appearance">
        <Row label="Theme">
          <Segmented
            value={theme}
            onChange={setTheme}
            options={[
              { value: 'system', label: 'System', icon: <Monitor size={15} /> },
              { value: 'light', label: 'Light', icon: <Sun size={15} /> },
              { value: 'dark', label: 'Dark', icon: <Moon size={15} /> },
            ]}
          />
        </Row>
        <Row label="Weight unit">
          <Segmented
            value={s.unit}
            onChange={(unit) => actions.setSettings({ unit })}
            options={[
              { value: 'kg', label: 'kg' },
              { value: 'lb', label: 'lb' },
            ]}
          />
        </Row>
      </Section>

      <Section
        title="Time estimator"
        hint={`Estimated = sets × (work + rest) + setup. A 3-set exercise ≈ ${fmtNum(Math.round(autoEstimateMin(3, s) * 10) / 10)} min.`}
      >
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              ['workSec', 'Work / set'],
              ['restSec', 'Rest / set'],
              ['setupSec', 'Setup'],
            ] as const
          ).map(([k, label]) => (
            <label key={k} className="field">
              <span className="field-label">{label}</span>
              <div className="relative">
                <NumberField
                  integer
                  className="input pr-7"
                  value={s[k]}
                  onCommit={(v) => actions.setSettings({ [k]: Math.min(3600, v ?? 0) })}
                />
                <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs text-neutral-400">s</span>
              </div>
            </label>
          ))}
        </div>
      </Section>

      <Section title="Backup & sync" hint="Move your routine between phone and laptop: export here, import there.">
        <div className="grid grid-cols-2 gap-2">
          <button
            className="btn btn-ghost"
            onClick={() => {
              const blob = new Blob([json()], { type: 'application/json' });
              const a = document.createElement('a');
              a.href = URL.createObjectURL(blob);
              a.download = `workout-planner-backup.json`;
              a.click();
              setTimeout(() => URL.revokeObjectURL(a.href), 1000);
            }}
          >
            <Download size={17} /> Export file
          </button>
          <button className="btn btn-ghost" onClick={async () => notify((await copyText(json())) ? 'Copied backup JSON' : 'Copy failed')}>
            <ClipboardCopy size={17} /> Copy JSON
          </button>
          <button className="btn btn-ghost" onClick={() => fileRef.current?.click()}>
            <Upload size={17} /> Import file
          </button>
          <button className="btn btn-ghost" onClick={() => setPasteOpen(true)}>
            <ClipboardCopy size={17} /> Paste JSON
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) importJson(await f.text());
          }}
        />
      </Section>

      <Section title="Share routine" hint="Creates a link containing your routine. Anyone who opens it can import a copy into their own device.">
        <label className="flex items-center gap-2.5 text-sm">
          <input
            type="checkbox"
            className="h-4 w-4 accent-red-600"
            checked={includeStats}
            onChange={(e) => {
              setIncludeStats(e.target.checked);
              setShareUrl(null);
            }}
          />
          Include my weights &amp; recorded times
        </label>
        <button
          className="btn btn-primary mt-3 w-full"
          disabled={data.days.length === 0}
          onClick={() => setShareUrl(buildShareUrl(data.days, data.customExercises, includeStats))}
        >
          <Link2 size={17} /> Generate share link
        </button>
        {shareUrl && (
          <div className="mt-3 space-y-2">
            <input className="input font-mono text-xs" readOnly value={shareUrl} onFocus={(e) => e.currentTarget.select()} />
            <div className="grid grid-cols-2 gap-2">
              <button className="btn btn-ghost" onClick={async () => notify((await copyText(shareUrl)) ? 'Link copied' : 'Copy failed')}>
                <ClipboardCopy size={17} /> Copy link
              </button>
              <button
                className="btn btn-ghost"
                disabled={!('share' in navigator)}
                onClick={() => navigator.share?.({ title: 'My workout routine', url: shareUrl }).catch(() => {})}
              >
                <Share2 size={17} /> Share…
              </button>
            </div>
          </div>
        )}
      </Section>

      {data.customExercises.length > 0 && (
        <Section title="Custom exercises">
          <ul className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {data.customExercises.map((c) => (
              <li key={c.id} className="flex items-center gap-2 py-2">
                <span className="flex-1 truncate text-sm">
                  {c.name} <span className="text-neutral-400">· {c.equipment}</span>
                </span>
                <button
                  className="icon-btn hover:text-red-600"
                  aria-label={`Delete ${c.name}`}
                  onClick={() => confirm(`Delete "${c.name}"? It will be removed from your days too.`) && actions.deleteCustomExercise(c.id)}
                >
                  <Trash2 size={17} />
                </button>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Privacy">
        <p className="flex gap-2 text-sm text-neutral-600 dark:text-neutral-300">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-green-600" />
          Your data lives only in this browser's local storage. No accounts, no analytics, no servers.
        </p>
        <button
          className="btn btn-danger mt-3 w-full"
          onClick={() => {
            if (confirm('Erase all workout days, custom exercises and settings on this device?')) {
              localStorage.removeItem('wp.timers');
              actions.replaceAll(emptyData());
              notify('All data erased');
            }
          }}
        >
          <Trash2 size={17} /> Erase all data
        </button>
      </Section>

      <p className="pb-4 text-center text-xs text-neutral-400">Workout Planner · works offline</p>

      <Sheet
        open={pasteOpen}
        onClose={() => setPasteOpen(false)}
        title="Paste backup JSON"
        footer={
          <button
            className="btn btn-primary mb-3 w-full"
            disabled={!paste.trim()}
            onClick={() => {
              if (importJson(paste)) {
                setPaste('');
                setPasteOpen(false);
              }
            }}
          >
            Import
          </button>
        }
      >
        <textarea
          className="input h-64 w-full py-2 font-mono text-xs"
          value={paste}
          onChange={(e) => setPaste(e.target.value)}
          placeholder='{"version":1,"days":[...]}'
        />
      </Sheet>

      {flash && (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center sm:bottom-8">
          <div className="flex items-center gap-2 rounded-full bg-neutral-900 px-4 py-2 text-sm text-white shadow-lg dark:bg-white dark:text-neutral-900">
            <Check size={16} /> {flash}
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="card p-4">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">{title}</h2>
      {hint && <p className="mt-1 text-xs text-neutral-500">{hint}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </div>
  );
}

function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; icon?: ReactNode }[];
}) {
  return (
    <div className="inline-flex rounded-xl bg-neutral-100 p-1 dark:bg-neutral-800">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition ${
            value === o.value
              ? 'bg-white text-neutral-900 shadow-sm dark:bg-neutral-600 dark:text-white'
              : 'text-neutral-500 dark:text-neutral-400'
          }`}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}
