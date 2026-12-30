import { useEffect, useState } from 'react';
import { GlassConfig, WALLPAPER_PRESETS } from './data/liquidData';
import { LauncherPreview } from './components/LauncherPreview';
import { PreviewStudio } from './components/PreviewStudio';
import { TokensShowcase } from './components/TokensShowcase';
import { ArchitectureExplorer } from './components/ArchitectureExplorer';
import { FeasibilityMatrix } from './components/FeasibilityMatrix';

type ActiveTab = 'launcher' | 'preview' | 'tokens' | 'architecture' | 'feasibility';

const DEFAULT_CONFIG: GlassConfig = {
  mode: 'light',
  wallpaperId: 'aurora',
  blurPx: 24,
  surfaceOpacity: 0.56,
  rimIntensity: 0.8,
  cornerRadius: 26,
};

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'launcher', label: 'Launcher' },
  { id: 'preview', label: 'Studio' },
  { id: 'tokens', label: 'Tokens' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'feasibility', label: 'Feasibility' },
];

const STORAGE_KEY = 'lumenos_glass_config_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('launcher');
  const [config, setConfig] = useState<GlassConfig>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
      }
    } catch {
      // Ignore storage access issues
    }
    return DEFAULT_CONFIG;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage access issues
    }
  }, [config]);

  useEffect(() => {
    const root = document.documentElement;
    if (config.mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const preset =
      WALLPAPER_PRESETS.find((w) => w.id === config.wallpaperId) ?? WALLPAPER_PRESETS[0];
    root.style.setProperty(
      '--liquid-accent',
      config.mode === 'dark' ? preset.accentDark : preset.accentLight
    );
    root.style.setProperty(
      '--liquid-accent-rgb',
      config.mode === 'dark' ? preset.accentRgbDark : preset.accentRgbLight
    );
  }, [config.mode, config.wallpaperId]);

  const handleReset = () => {
    setConfig(DEFAULT_CONFIG);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-slate-900 dark:bg-[#0B0F17] dark:text-slate-100 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-[#F4F6F9]/85 dark:bg-[#0B0F17]/85 backdrop-blur-xl transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
        <div className="mx-auto max-w-[1240px] h-16 px-5 sm:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('launcher')}
            className="text-[17px] font-bold tracking-[-0.03em] text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer harmony-press"
          >
            LUMENOS
          </button>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] harmony-press ${
                    active
                      ? 'text-slate-900 dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-sky-600 dark:bg-sky-400 transition-all duration-350 ease-[cubic-bezier(0.32,0.72,0,1)] origin-center ${
                      active ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={() => setActiveTab('architecture')}
            className="min-h-[38px] rounded-xl bg-slate-900 dark:bg-slate-100 px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer harmony-press"
          >
            Inspect Kotlin
          </button>
        </div>

        {/* Compact mobile navigation row */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden flex items-center gap-5 overflow-x-auto px-5 pb-2.5 text-xs font-medium border-t border-slate-200/60 dark:border-slate-800/60 pt-2"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-300 harmony-press ${
                  active
                    ? 'text-sky-700 dark:text-sky-300 font-semibold'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content with smooth HarmonyOS tab lift */}
      <main className="flex-1">
        <div key={activeTab} className="harmony-tab-enter">
          {activeTab === 'launcher' && (
            <LauncherPreview config={config} onChangeConfig={setConfig} />
          )}
          {activeTab === 'preview' && (
            <PreviewStudio
              config={config}
              onChangeConfig={setConfig}
              onResetConfig={handleReset}
            />
          )}
          {activeTab === 'tokens' && (
            <TokensShowcase config={config} onChangeConfig={setConfig} />
          )}
          {activeTab === 'architecture' && <ArchitectureExplorer />}
          {activeTab === 'feasibility' && <FeasibilityMatrix />}
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 py-6 transition-colors duration-500">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>LUMENOS v1.0.0 · Milestones 1–12 Complete</span>
          <span>Modular Kotlin &amp; Jetpack Compose architecture under /android</span>
        </div>
      </footer>
    </div>
  );
}
