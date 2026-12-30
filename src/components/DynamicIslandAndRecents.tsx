import React from 'react';
import {
  Bell,
  Music,
  Pause,
  Play,
  SkipForward,
  Timer,
  X,
} from 'lucide-react';
import { GlassConfig } from '../data/liquidData';
import { LiquidGlassSurface } from './GlassPrimitives';
import { IosAppIcon } from './IosAppIcon';

export type IslandMode = 'idle' | 'media' | 'timer' | 'alert';

interface DynamicIslandPillProps {
  config: GlassConfig;
  mode: IslandMode;
  expanded: boolean;
  onToggleExpand: () => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  trackTitle: string;
  trackArtist: string;
  onNextTrack: () => void;
  timerSeconds: number;
  timerRunning: boolean;
  onToggleTimer: () => void;
}

export function DynamicIslandPill({
  config,
  mode,
  expanded,
  onToggleExpand,
  isPlaying,
  onTogglePlay,
  trackTitle,
  trackArtist,
  onNextTrack,
  timerSeconds,
  timerRunning,
  onToggleTimer,
}: DynamicIslandPillProps) {
  const isDark = config.mode === 'dark';
  const mins = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
  const secs = String(timerSeconds % 60).padStart(2, '0');
  const showExpanded = expanded && mode !== 'idle';

  return (
    <div className="relative z-20 flex justify-center px-3 pt-1">
      <div
        role="button"
        tabIndex={0}
        onClick={onToggleExpand}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleExpand();
          }
        }}
        aria-label="Dynamic Island"
        style={{
          background: isDark ? 'rgba(9, 12, 18, 0.92)' : 'rgba(15, 23, 42, 0.9)',
          color: '#F8FAFC',
          boxShadow: '0 10px 28px -8px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
        }}
        className={`backdrop-blur-2xl border border-white/15 cursor-pointer transition-all duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] select-none will-change-transform active:scale-[0.96] ${
          showExpanded
            ? 'w-full rounded-[26px] px-4 py-3.5'
            : mode === 'idle'
              ? 'w-[92px] h-[26px] rounded-full flex items-center justify-center'
              : 'rounded-full px-3.5 py-1.5 inline-flex items-center gap-2'
        }`}
      >
        {mode === 'idle' && (
          <span className="h-2 w-2 rounded-full bg-white/30" aria-hidden="true" />
        )}

        {mode === 'media' && !showExpanded && (
          <>
            <Music className="h-3.5 w-3.5 text-sky-400 shrink-0" />
            <span className="text-[11px] font-medium max-w-[110px] truncate">{trackTitle}</span>
          </>
        )}

        {mode === 'media' && showExpanded && (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="h-10 w-10 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-600 flex items-center justify-center shrink-0">
                <Music className="h-5 w-5 text-white" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{trackTitle}</p>
                <p className="text-xs text-slate-300 truncate">{trackArtist}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label={isPlaying ? 'Pause' : 'Play'}
                onClick={(e) => {
                  e.stopPropagation();
                  onTogglePlay();
                }}
                className="h-8 w-8 rounded-full bg-white text-slate-950 flex items-center justify-center cursor-pointer"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                aria-label="Next track"
                onClick={(e) => {
                  e.stopPropagation();
                  onNextTrack();
                }}
                className="h-8 w-8 rounded-full bg-white/15 text-white flex items-center justify-center cursor-pointer"
              >
                <SkipForward className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {mode === 'timer' && !showExpanded && (
          <>
            <Timer className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span className="text-[11px] font-mono font-medium tabular-nums">
              {mins}:{secs}
            </span>
          </>
        )}

        {mode === 'timer' && showExpanded && (
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] text-amber-300 font-medium">Focus Timer</p>
              <p className="text-2xl font-semibold font-mono tabular-nums text-white leading-tight">
                {mins}:{secs}
              </p>
            </div>
            <button
              type="button"
              aria-label={timerRunning ? 'Pause timer' : 'Resume timer'}
              onClick={(e) => {
                e.stopPropagation();
                onToggleTimer();
              }}
              className="h-10 w-10 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center cursor-pointer"
            >
              {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
          </div>
        )}

        {mode === 'alert' && !showExpanded && (
          <>
            <Bell className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            <span className="text-[11px] font-medium max-w-[120px] truncate">Maya Lin</span>
          </>
        )}

        {mode === 'alert' && showExpanded && (
          <div className="flex items-start gap-3">
            <span className="h-9 w-9 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
              <Bell className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white">Maya Lin · Messages</p>
              <p className="text-xs text-slate-300 mt-0.5">
                Glass reflections look super balanced on Aurora Light.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export interface RecentAppCard {
  id: string;
  label: string;
  subtitle: string;
  gradient: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface RecentAppsOverlayProps {
  config: GlassConfig;
  apps: RecentAppCard[];
  onOpenApp: (id: string) => void;
  onDismissApp: (id: string) => void;
  onClearAll: () => void;
  onClose: () => void;
}

export function RecentAppsOverlay({
  config,
  apps,
  onOpenApp,
  onDismissApp,
  onClearAll,
  onClose,
}: RecentAppsOverlayProps) {
  const isDark = config.mode === 'dark';
  const primaryText = isDark ? 'text-slate-100' : 'text-slate-900';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-600';

  return (
    <div
      className="absolute inset-0 z-25 flex flex-col p-4 backdrop-blur-2xl"
      style={{
        background: isDark ? 'rgba(9, 13, 22, 0.80)' : 'rgba(241, 246, 252, 0.82)',
      }}
    >
      <div className="flex items-center justify-between pt-2 mb-4">
        <div>
          <h2 className={`text-lg font-semibold ${primaryText}`}>Recent Apps</h2>
          <p className={`text-[11px] ${mutedText}`}>
            Tier C native overview · in-launcher drawer alternative
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Recent Apps"
          className={`h-9 w-9 rounded-full flex items-center justify-center cursor-pointer ${
            isDark ? 'bg-white/10 text-white' : 'bg-slate-900/10 text-slate-900'
          }`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {apps.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <p className={`text-xs ${mutedText}`}>No recent apps open.</p>
        </div>
      ) : (
        <div className="flex-1 flex items-center gap-3 overflow-x-auto harmony-scroll pb-2 px-1">
          {apps.map((app, idx) => (
              <div
                key={app.id}
                className="w-[210px] shrink-0 flex flex-col gap-2 harmony-icon-stagger"
                style={{ animationDelay: `${Math.min(idx * 48, 220)}ms` }}
              >
                <div className="flex items-center justify-between px-1">
                  <span className={`text-xs font-semibold truncate ${primaryText}`}>{app.label}</span>
                  <button
                    type="button"
                    aria-label={`Close ${app.label}`}
                    onClick={() => onDismissApp(app.id)}
                    className={`h-6 w-6 rounded-full flex items-center justify-center cursor-pointer harmony-press ${
                      isDark ? 'bg-white/10 text-slate-300' : 'bg-slate-900/10 text-slate-700'
                    }`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenApp(app.id)}
                  className="text-left cursor-pointer harmony-press"
                >
                  <LiquidGlassSurface
                    config={config}
                    tier="regular"
                    radiusOverride={26}
                    className="h-[340px] p-5 flex flex-col justify-between"
                  >
                    <IosAppIcon id={app.id} size={58} />
                    <div>
                      <p className={`text-base font-semibold ${primaryText}`}>{app.label}</p>
                      <p className={`text-xs mt-1 ${mutedText}`}>{app.subtitle}</p>
                    </div>
                  </LiquidGlassSurface>
                </button>
              </div>
            ))}
        </div>
      )}

      <div className="pt-3 flex items-center justify-center">
        <button
          type="button"
          onClick={onClearAll}
          disabled={apps.length === 0}
          className={`min-h-[40px] rounded-full px-5 text-xs font-semibold cursor-pointer disabled:opacity-40 ${
            isDark ? 'bg-white/15 text-white' : 'bg-slate-900 text-white'
          }`}
        >
          Clear All
        </button>
      </div>
    </div>
  );
}
