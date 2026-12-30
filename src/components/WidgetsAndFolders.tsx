import { useEffect, useState } from 'react';
import {
  Calendar,
  ChevronRight,
  CloudSun,
  Pause,
  Play,
  Plus,
  X,
} from 'lucide-react';
import { GlassConfig } from '../data/liquidData';
import { LiquidGlassSurface } from './GlassPrimitives';
import { IosAppIcon } from './IosAppIcon';

export type SmartWidgetId = 'weather' | 'batteries' | 'calendar' | 'focus';

const WIDGET_META: Record<SmartWidgetId, { label: string; description: string }> = {
  weather: { label: 'Weather', description: 'Current temperature, high/low & sky summary' },
  batteries: { label: 'Batteries', description: 'Phone, Watch & Buds circular gauges' },
  calendar: { label: 'Up Next', description: 'Upcoming schedule & meeting times' },
  focus: { label: 'Deep Focus', description: '25-minute countdown timer widget' },
};

interface SmartStackCardProps {
  config: GlassConfig;
  enabledWidgets: SmartWidgetId[];
  activeIndex: number;
  onSelectIndex: (idx: number) => void;
  onOpenGallery: () => void;
}

export function SmartStackCard({
  config,
  enabledWidgets,
  activeIndex,
  onSelectIndex,
  onOpenGallery,
}: SmartStackCardProps) {
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);

  useEffect(() => {
    if (!focusRunning || focusSeconds <= 0) return;
    const id = window.setInterval(() => {
      setFocusSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusRunning, focusSeconds]);

  const isDark = config.mode === 'dark';
  const primaryText = isDark ? 'text-slate-100' : 'text-slate-900';
  const mutedText = isDark ? 'text-slate-300' : 'text-slate-600';

  const safeList = enabledWidgets.length > 0 ? enabledWidgets : (['weather'] as SmartWidgetId[]);
  const safeIndex = activeIndex % safeList.length;
  const active = safeList[safeIndex];

  const handleCycle = () => {
    onSelectIndex((safeIndex + 1) % safeList.length);
  };

  const mins = String(Math.floor(focusSeconds / 60)).padStart(2, '0');
  const secs = String(focusSeconds % 60).padStart(2, '0');

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleCycle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCycle();
        }
      }}
      aria-label="Smart Stack widget — tap to cycle"
      className="cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 rounded-[26px]"
    >
      <LiquidGlassSurface
        config={config}
        tier="thin"
        radiusOverride={26}
        className="px-4 py-3.5 min-h-[106px] flex items-center justify-between gap-3"
      >
        <div key={active} className="flex-1 min-w-0 harmony-card-swap">
          {active === 'weather' && (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-white shrink-0 shadow-sm">
                  <CloudSun className="h-6 w-6" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className={`text-[24px] leading-none font-semibold tracking-[-0.03em] tabular-nums ${primaryText}`}>
                    21°
                  </div>
                  <p className={`mt-1 text-xs font-medium truncate ${mutedText}`}>
                    Clear · H:24° L:15°
                  </p>
                </div>
              </div>
              <div className={`hidden sm:flex items-center gap-2.5 text-[11px] font-medium tabular-nums ${mutedText}`}>
                <div className="text-center">
                  <p className="opacity-70">Now</p>
                  <p className={primaryText}>21°</p>
                </div>
                <div className="text-center">
                  <p className="opacity-70">2p</p>
                  <p className={primaryText}>23°</p>
                </div>
                <div className="text-center">
                  <p className="opacity-70">5p</p>
                  <p className={primaryText}>20°</p>
                </div>
              </div>
            </div>
          )}

          {active === 'batteries' && (
            <div className="flex items-center justify-around gap-2">
              <BatteryGauge label="Phone" percent={86} color="#34C759" isDark={isDark} />
              <BatteryGauge label="Watch" percent={72} color="#32ADE6" isDark={isDark} />
              <BatteryGauge label="Buds" percent={94} color="#007AFF" isDark={isDark} />
            </div>
          )}

          {active === 'calendar' && (
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-white flex flex-col items-center justify-center leading-none shrink-0 shadow-sm">
                <span className="text-[9px] font-bold text-[#FF3B30]">WED</span>
                <span className="text-[18px] font-light text-slate-900 tabular-nums">30</span>
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <Calendar className="h-3 w-3 text-[#FF3B30] shrink-0" aria-hidden="true" />
                  <p className={`text-xs font-semibold truncate ${primaryText}`}>
                    10:00 AM · Design Sync
                  </p>
                </div>
                <p className={`text-[11px] truncate ${mutedText}`}>
                  2:30 PM · Prototype Review
                </p>
              </div>
            </div>
          )}

          {active === 'focus' && (
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className={`text-[11px] font-medium ${mutedText}`}>Deep Focus</p>
                <p className={`text-[26px] leading-tight font-semibold font-mono tabular-nums ${primaryText}`}>
                  {mins}:{secs}
                </p>
              </div>
              <button
                type="button"
                aria-label={focusRunning ? 'Pause focus timer' : 'Start focus timer'}
                onClick={(e) => {
                  e.stopPropagation();
                  setFocusRunning((v) => !v);
                }}
                className="h-10 w-10 rounded-full bg-sky-500 text-white flex items-center justify-center cursor-pointer shadow-sm active:scale-95 transition-transform"
              >
                {focusRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
            </div>
          )}
        </div>

        {/* Right Stack Dots + Gallery Trigger */}
        <div className="flex flex-col items-center justify-between self-stretch py-0.5 pl-1 shrink-0">
          <div className="flex flex-col gap-1.5 my-auto">
            {safeList.map((id, idx) => (
              <span
                key={id}
                className={`block rounded-full transition-all duration-350 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                  idx === safeIndex
                    ? isDark
                      ? 'h-3 w-1.5 bg-white'
                      : 'h-3 w-1.5 bg-slate-900'
                    : isDark
                      ? 'h-1.5 w-1.5 bg-white/30'
                      : 'h-1.5 w-1.5 bg-slate-900/25'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label="Open Widget Gallery"
            onClick={(e) => {
              e.stopPropagation();
              onOpenGallery();
            }}
            className={`mt-1 h-5 w-5 rounded-full flex items-center justify-center cursor-pointer opacity-70 hover:opacity-100 ${
              isDark ? 'bg-white/15 text-white' : 'bg-slate-900/10 text-slate-900'
            }`}
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>
      </LiquidGlassSurface>
    </div>
  );
}

function BatteryGauge({
  label,
  percent,
  color,
  isDark,
}: {
  label: string;
  percent: number;
  color: string;
  isDark: boolean;
}) {
  const r = 17;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - percent / 100);
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="44" height="44" viewBox="0 0 44 44">
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke={isDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.12)'}
          strokeWidth="4"
        />
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform="rotate(-90 22 22)"
        />
        <text
          x="22"
          y="26"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill={isDark ? '#FFFFFF' : '#0F172A'}
          className="tabular-nums"
        >
          {percent}
        </text>
      </svg>
      <span className={`text-[10px] font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
        {label}
      </span>
    </div>
  );
}

export interface FolderAppItem {
  id: string;
  label: string;
}

interface GlassFolderTileProps {
  config: GlassConfig;
  title: string;
  appIds: string[];
  onClick: () => void;
}

export function GlassFolderTile({ config, title, appIds, onClick }: GlassFolderTileProps) {
  const isDark = config.mode === 'dark';
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 rounded-2xl"
    >
      <div className="harmony-icon-press">
        <LiquidGlassSurface
          config={config}
          tier="regular"
          radiusOverride={15}
          className="h-[58px] w-[58px] p-1.5 grid grid-cols-2 gap-1 place-items-center"
        >
          {appIds.slice(0, 4).map((appId) => (
            <IosAppIcon key={appId} id={appId} size={20} />
          ))}
        </LiquidGlassSurface>
      </div>
      <span
        className={`text-[11px] font-medium leading-tight max-w-[70px] truncate ${
          isDark ? 'text-slate-100' : 'text-slate-900'
        }`}
        style={{
          textShadow: isDark ? '0 1px 6px rgba(0,0,0,0.45)' : '0 1px 6px rgba(255,255,255,0.65)',
        }}
      >
        {title}
      </span>
    </button>
  );
}

interface ExpandedFolderOverlayProps {
  config: GlassConfig;
  title: string;
  apps: FolderAppItem[];
  onRename: (next: string) => void;
  onLaunchApp: (appId: string) => void;
  onClose: () => void;
}

export function ExpandedFolderOverlay({
  config,
  title,
  apps,
  onRename,
  onLaunchApp,
  onClose,
}: ExpandedFolderOverlayProps) {
  const isDark = config.mode === 'dark';
  const primaryText = isDark ? 'text-white' : 'text-slate-900';

  return (
    <div
      onClick={onClose}
      className="absolute inset-0 z-25 flex flex-col items-center justify-center px-6 backdrop-blur-2xl"
      style={{
        background: isDark ? 'rgba(8, 12, 22, 0.65)' : 'rgba(235, 243, 252, 0.58)',
      }}
    >
      <input
        type="text"
        value={title}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => onRename(e.target.value)}
        aria-label="Folder name"
        className={`mb-5 bg-transparent text-center text-[24px] font-semibold tracking-[-0.02em] outline-none ${primaryText}`}
      />
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-[300px]">
        <LiquidGlassSurface config={config} tier="thick" radiusOverride={32} className="p-6">
          <div className="grid grid-cols-3 gap-x-4 gap-y-5">
            {apps.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => onLaunchApp(app.id)}
                className="flex flex-col items-center gap-1.5 cursor-pointer harmony-icon-press"
              >
                <IosAppIcon id={app.id} size={58} />
                <span className={`text-[11px] font-medium truncate max-w-[74px] ${primaryText}`}>
                  {app.label}
                </span>
              </button>
            ))}
          </div>
        </LiquidGlassSurface>
      </div>
      <p className={`mt-5 text-xs opacity-70 ${primaryText}`}>Tap outside to close</p>
    </div>
  );
}

interface WidgetGalleryOverlayProps {
  config: GlassConfig;
  enabledWidgets: SmartWidgetId[];
  onToggleWidget: (id: SmartWidgetId) => void;
  onClose: () => void;
}

export function WidgetGalleryOverlay({
  config,
  enabledWidgets,
  onToggleWidget,
  onClose,
}: WidgetGalleryOverlayProps) {
  const isDark = config.mode === 'dark';
  const primaryText = isDark ? 'text-slate-100' : 'text-slate-900';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-600';

  return (
    <div
      className="absolute inset-0 z-25 flex flex-col p-4 backdrop-blur-2xl"
      style={{
        background: isDark ? 'rgba(9, 13, 22, 0.84)' : 'rgba(241, 246, 252, 0.86)',
      }}
    >
      <div className="flex items-center justify-between pt-2 mb-4">
        <div>
          <h2 className={`text-lg font-semibold ${primaryText}`}>Widget Gallery</h2>
          <p className={`text-[11px] ${mutedText}`}>Customize your Smart Stack · AppWidgetHost ready</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Widget Gallery"
          className={`h-9 w-9 rounded-full flex items-center justify-center cursor-pointer ${
            isDark ? 'bg-white/10 text-white' : 'bg-slate-900/10 text-slate-900'
          }`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-2.5 flex-1 overflow-y-auto">
        {(Object.keys(WIDGET_META) as SmartWidgetId[]).map((id) => {
          const meta = WIDGET_META[id];
          const enabled = enabledWidgets.includes(id);
          return (
            <button
              key={id}
              type="button"
              onClick={() => onToggleWidget(id)}
              className="w-full text-left cursor-pointer"
            >
              <LiquidGlassSurface
                config={config}
                tier={enabled ? 'regular' : 'ultra-thin'}
                radiusOverride={20}
                className="p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className={`text-sm font-semibold ${primaryText}`}>{meta.label}</p>
                  <p className={`text-xs mt-0.5 ${mutedText}`}>{meta.description}</p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold shrink-0 ${
                    enabled
                      ? 'bg-[#34C759]/20 text-[#34C759]'
                      : isDark
                        ? 'bg-white/10 text-slate-300'
                        : 'bg-slate-900/10 text-slate-700'
                  }`}
                >
                  {enabled ? 'Added' : 'Add'}
                  <ChevronRight className="h-3 w-3" />
                </span>
              </LiquidGlassSurface>
            </button>
          );
        })}
      </div>
    </div>
  );
}
