import { CalendarRange, Dumbbell, Settings as SettingsIcon } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { ImportDialog } from './components/ImportDialog';
import { RoutineTab } from './components/RoutineTab';
import { SettingsTab } from './components/SettingsTab';
import { ThemeContext } from './components/ThemeContext';
import { WeeklyTab } from './components/WeeklyTab';
import { parseShareHash, reIdDays, type SharePayload } from './lib/share';
import { sanitizeDays, sanitizeExercise, useAppData } from './lib/store';
import { useTheme } from './lib/theme';
import type { Exercise } from './types';

type Tab = 'routine' | 'weekly' | 'settings';

const TABS: { id: Tab; label: string; icon: ReactNode }[] = [
  { id: 'routine', label: 'Routine', icon: <Dumbbell size={20} /> },
  { id: 'weekly', label: 'Weekly Map', icon: <CalendarRange size={20} /> },
  { id: 'settings', label: 'Settings', icon: <SettingsIcon size={20} /> },
];

export default function App() {
  const { data, lookup, actions } = useAppData();
  const theme = useTheme();
  const [tab, setTab] = useState<Tab>('routine');
  const [activeDayId, setActiveDayId] = useState<string | null>(() => localStorage.getItem('wp.activeDay'));
  const [shared, setShared] = useState<SharePayload | null>(null);

  useEffect(() => {
    if (activeDayId) localStorage.setItem('wp.activeDay', activeDayId);
  }, [activeDayId]);

  // Shared-routine links: #import=<lz-string>
  useEffect(() => {
    const check = () => {
      const p = parseShareHash(location.hash);
      if (p) setShared(p);
      if (location.hash.startsWith('#import=')) history.replaceState(null, '', location.pathname + location.search);
    };
    check();
    window.addEventListener('hashchange', check);
    return () => window.removeEventListener('hashchange', check);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [tab]);

  return (
    <ThemeContext.Provider value={theme.dark}>
      <div className="min-h-dvh bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
        {/* Desktop top bar */}
        <header className="sticky top-0 z-30 hidden border-b border-neutral-200 bg-white/80 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-950/80 sm:block">
          <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-6">
            <div className="flex items-center gap-2 font-bold tracking-tight">
              <img src="./favicon.svg" alt="" className="h-7 w-7" /> Workout Planner
            </div>
            <nav className="flex gap-1">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium transition ${
                    tab === t.id
                      ? 'bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white'
                      : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  {t.icon}
                  {t.label}
                </button>
              ))}
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 pb-28 pt-safe-4 sm:px-6 sm:pb-12 sm:pt-6">
          {tab === 'routine' && (
            <RoutineTab data={data} lookup={lookup} actions={actions} activeDayId={activeDayId} setActiveDayId={setActiveDayId} />
          )}
          {tab === 'weekly' && (
            <WeeklyTab
              data={data}
              lookup={lookup}
              onOpenDay={(id) => {
                setActiveDayId(id);
                setTab('routine');
              }}
            />
          )}
          {tab === 'settings' && <SettingsTab data={data} actions={actions} theme={theme.pref} setTheme={theme.setPref} />}
        </main>

        {/* Mobile bottom bar */}
        <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white/90 pb-safe backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-950/90 sm:hidden">
          <div className="grid grid-cols-3">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition ${
                  tab === t.id ? 'text-red-600 dark:text-red-400' : 'text-neutral-500'
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>
        </nav>

        <ImportDialog
          payload={shared}
          hasExisting={data.days.length > 0}
          lookup={lookup}
          onClose={() => setShared(null)}
          onImport={(mode) => {
            if (!shared) return;
            const days = reIdDays(sanitizeDays(shared.days));
            const customs = shared.customExercises.map(sanitizeExercise).filter(Boolean) as Exercise[];
            actions.addDays(days, customs, mode === 'replace');
            if (days[0]) setActiveDayId(days[0].id);
            setShared(null);
            setTab('routine');
          }}
        />
      </div>
    </ThemeContext.Provider>
  );
}
