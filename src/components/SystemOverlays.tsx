import React, { useRef, useState } from 'react';
import {
  Bell,
  Bluetooth,
  Calculator,
  Camera,
  Cast,
  Check,
  Flashlight,
  Lock,
  Moon,
  Pause,
  Plane,
  Play,
  Radio,
  Signal,
  SkipBack,
  SkipForward,
  Sun,
  Timer,
  Trash2,
  Volume1,
  Volume2,
  VolumeX,
  Wifi,
  X,
} from 'lucide-react';
import { GlassConfig } from '../data/liquidData';
import { LiquidGlassSurface } from './GlassPrimitives';

export interface PreviewNotification {
  id: string;
  app: string;
  title: string;
  body: string;
  time: string;
}

export const SAMPLE_NOTIFICATIONS: PreviewNotification[] = [
  {
    id: 'n1',
    app: 'Messages',
    title: 'Maya Lin',
    body: 'Glass reflections look super balanced on Aurora Light.',
    time: '2m',
  },
  {
    id: 'n2',
    app: 'Calendar',
    title: 'Design Review',
    body: 'Starts in 20 minutes · Studio Room 2',
    time: '14m',
  },
  {
    id: 'n3',
    app: 'Mail',
    title: 'Android Release Notes',
    body: 'API 35 target checks and RenderEffect blur notes.',
    time: '1h',
  },
  {
    id: 'n4',
    app: 'Weather',
    title: 'Clear skies today',
    body: 'High of 22° with calm coastal breeze this afternoon.',
    time: '2h',
  },
];

interface ControlCenterShadeProps {
  config: GlassConfig;
  brightness: number;
  volume: number;
  onChangeBrightness: (v: number) => void;
  onChangeVolume: (v: number) => void;
  onToggleDarkMode: () => void;
  onOpenApp?: (appId: string) => void;
  onClose: () => void;
}

const TRACKS = [
  { title: 'Glacier Drift', artist: 'Kaito Sato' },
  { title: 'Silver Rain', artist: 'Noa Mercer' },
  { title: 'Glass Horizon', artist: 'Sora Hale' },
];

/** Authentic iOS vertical capsule slider supporting smooth pointer drag */
function IosVerticalSlider({
  value,
  min = 0,
  max = 1,
  label,
  onChange,
  icon,
}: {
  value: number;
  min?: number;
  max?: number;
  label: string;
  onChange: (next: number) => void;
  icon: React.ReactNode;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  const updateFromClientY = (clientY: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = 1 - (clientY - rect.top) / rect.height;
    const clamped = Math.max(0, Math.min(1, ratio));
    const next = min + clamped * (max - min);
    onChange(Number(next.toFixed(2)));
  };

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={Math.round(min * 100)}
      aria-valuemax={Math.round(max * 100)}
      aria-valuenow={Math.round(value * 100)}
      onPointerDown={(e) => {
        e.stopPropagation();
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientY(e.clientY);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        e.stopPropagation();
        updateFromClientY(e.clientY);
      }}
      onPointerUp={(e) => {
        draggingRef.current = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
      }}
      onKeyDown={(e) => {
        const step = (max - min) * 0.06;
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          onChange(Math.min(max, value + step));
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          onChange(Math.max(min, value - step));
        }
      }}
      onClick={(e) => e.stopPropagation()}
      className="relative h-full w-full rounded-[24px] overflow-hidden cursor-ns-resize select-none touch-none border border-white/15 bg-black/38 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] active:scale-[1.03] transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)]"
    >
      {/* Crisp white liquid level rising from the bottom */}
      <div
        className="absolute inset-x-0 bottom-0 bg-white/95 transition-[height] duration-75"
        style={{ height: `${pct}%` }}
      />
      {/* Bottom glyph flips from white to dark ink as level covers it */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-4 flex items-center justify-center transition-colors duration-150 ${
          pct > 26 ? 'text-[#2C2C2E]' : 'text-white/90'
        }`}
      >
        {icon}
      </div>
    </div>
  );
}

export function ControlCenterShade({
  config,
  brightness,
  volume,
  onChangeBrightness,
  onChangeVolume,
  onToggleDarkMode,
  onOpenApp,
  onClose,
}: ControlCenterShadeProps) {
  const [airplane, setAirplane] = useState(false);
  const [cellular, setCellular] = useState(true);
  const [wifi, setWifi] = useState(true);
  const [bluetooth, setBluetooth] = useState(true);
  const [rotationLocked, setRotationLocked] = useState(true);
  const [focusOn, setFocusOn] = useState(false);
  const [mirroring, setMirroring] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [trackIndex, setTrackIndex] = useState(0);
  const [statusLabel, setStatusLabel] = useState<string | null>(null);

  const isDark = config.mode === 'dark';
  const track = TRACKS[trackIndex];

  const showNotice = (text: string) => {
    setStatusLabel(text);
    window.setTimeout(() => setStatusLabel(null), 1500);
  };

  const toggleAirplane = () => {
    const next = !airplane;
    setAirplane(next);
    if (next) {
      setCellular(false);
      setWifi(false);
      setBluetooth(false);
      showNotice('Airplane Mode On');
    } else {
      setCellular(true);
      setWifi(true);
      setBluetooth(true);
      showNotice('Airplane Mode Off');
    }
  };

  const moduleSurface =
    'bg-black/38 backdrop-blur-2xl border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]';

  const volumeIcon =
    volume <= 0.02 ? (
      <VolumeX className="h-5 w-5" />
    ) : volume < 0.5 ? (
      <Volume1 className="h-5 w-5" />
    ) : (
      <Volume2 className="h-5 w-5" />
    );

  return (
    <div
      onClick={onClose}
      className="absolute inset-0 z-25 flex flex-col px-4 pt-4 pb-3 backdrop-blur-3xl select-none"
      style={{
        background: isDark ? 'rgba(8, 10, 16, 0.56)' : 'rgba(20, 26, 36, 0.42)',
      }}
    >
      {/* Top quiet iOS indicator row */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center justify-between px-1 mb-3.5 text-[11px] font-semibold text-white/90"
      >
        <span className="truncate max-w-[200px]">
          {statusLabel ?? 'Control Center'}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Control Center"
          className="h-7 w-7 rounded-full bg-white/16 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer harmony-press"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Main iOS Control Center Grid */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex-1 flex flex-col justify-center gap-3.5 max-w-[344px] w-full mx-auto"
      >
        {/* Row 1: 2×2 Connectivity Pod + Now Playing Media Tile */}
        <div className="grid grid-cols-2 gap-3.5">
          {/* Connectivity Pod */}
          <div
            className={`aspect-square rounded-[28px] p-3 grid grid-cols-2 gap-2.5 place-items-center harmony-icon-stagger ${moduleSurface}`}
            style={{ animationDelay: '20ms' }}
          >
            <button
              type="button"
              aria-label="Airplane Mode"
              onClick={toggleAirplane}
              className={`h-[52px] w-[52px] rounded-full flex items-center justify-center cursor-pointer harmony-icon-press ${
                airplane ? 'bg-[#FF9500] text-white' : 'bg-white/16 text-white'
              }`}
            >
              <Plane className="h-5 w-5" />
            </button>

            <button
              type="button"
              aria-label="Cellular Data"
              onClick={() => {
                setCellular((v) => {
                  const next = !v;
                  showNotice(next ? 'Cellular On' : 'Cellular Off');
                  return next;
                });
              }}
              className={`h-[52px] w-[52px] rounded-full flex items-center justify-center cursor-pointer harmony-icon-press ${
                cellular ? 'bg-[#34C759] text-white' : 'bg-white/16 text-white'
              }`}
            >
              <Signal className="h-5 w-5" />
            </button>

            <button
              type="button"
              aria-label="Wi-Fi"
              onClick={() => {
                setWifi((v) => {
                  const next = !v;
                  showNotice(next ? 'Wi-Fi On' : 'Wi-Fi Off');
                  return next;
                });
              }}
              className={`h-[52px] w-[52px] rounded-full flex items-center justify-center cursor-pointer harmony-icon-press ${
                wifi ? 'bg-[#007AFF] text-white' : 'bg-white/16 text-white'
              }`}
            >
              <Wifi className="h-5 w-5" />
            </button>

            <button
              type="button"
              aria-label="Bluetooth"
              onClick={() => {
                setBluetooth((v) => {
                  const next = !v;
                  showNotice(next ? 'Bluetooth On' : 'Bluetooth Off');
                  return next;
                });
              }}
              className={`h-[52px] w-[52px] rounded-full flex items-center justify-center cursor-pointer harmony-icon-press ${
                bluetooth ? 'bg-[#007AFF] text-white' : 'bg-white/16 text-white'
              }`}
            >
              <Bluetooth className="h-5 w-5" />
            </button>
          </div>

          {/* Now Playing Tile */}
          <div
            className={`aspect-square rounded-[28px] p-3.5 flex flex-col justify-between text-white harmony-icon-stagger ${moduleSurface}`}
            style={{ animationDelay: '55ms' }}
          >
            <div className="flex justify-end">
              <button
                type="button"
                aria-label="Audio output"
                onClick={() => showNotice('Audio: LUMENOS Speaker')}
                className="text-white/70 hover:text-white cursor-pointer harmony-press"
              >
                <Radio className="h-4 w-4" />
              </button>
            </div>
            <div className="text-center px-1">
              <p className="text-[13px] font-semibold leading-tight truncate">{track.title}</p>
              <p className="text-[11px] text-white/65 truncate mt-0.5">{track.artist}</p>
            </div>
            <div className="flex items-center justify-between px-1 pb-0.5">
              <button
                type="button"
                aria-label="Previous track"
                onClick={() => setTrackIndex((i) => (i - 1 + TRACKS.length) % TRACKS.length)}
                className="text-white/90 hover:text-white cursor-pointer harmony-press"
              >
                <SkipBack className="h-4 w-4 fill-current" />
              </button>
              <button
                type="button"
                aria-label={isPlaying ? 'Pause' : 'Play'}
                onClick={() => setIsPlaying((v) => !v)}
                className="text-white cursor-pointer harmony-press"
              >
                {isPlaying ? (
                  <Pause className="h-6 w-6 fill-current" />
                ) : (
                  <Play className="h-6 w-6 fill-current" />
                )}
              </button>
              <button
                type="button"
                aria-label="Next track"
                onClick={() => setTrackIndex((i) => (i + 1) % TRACKS.length)}
                className="text-white/90 hover:text-white cursor-pointer harmony-press"
              >
                <SkipForward className="h-4 w-4 fill-current" />
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: Classic Asymmetric iOS Grid (Left: Lock/Dark/Mirroring/Focus | Right: 2 Vertical Sliders) */}
        <div className="grid grid-cols-2 gap-3.5 h-[196px]">
          <div className="flex flex-col gap-3 h-full">
            {/* Rotation Lock + Appearance */}
            <div className="grid grid-cols-2 gap-3 flex-1">
              <button
                type="button"
                aria-label="Rotation Lock"
                onClick={() => {
                  setRotationLocked((v) => {
                    const next = !v;
                    showNotice(next ? 'Portrait Orientation Lock: On' : 'Portrait Orientation Lock: Off');
                    return next;
                  });
                }}
                className={`rounded-[22px] flex items-center justify-center cursor-pointer harmony-icon-press harmony-icon-stagger ${
                  rotationLocked
                    ? 'bg-white/95 text-[#FF3B30] shadow-sm'
                    : `${moduleSurface} text-white`
                }`}
                style={{ animationDelay: '90ms' }}
              >
                <Lock className="h-6 w-6" />
              </button>

              <button
                type="button"
                aria-label="Dark Mode"
                onClick={() => {
                  onToggleDarkMode();
                  showNotice(isDark ? 'Appearance: Light' : 'Appearance: Dark');
                }}
                className={`rounded-[22px] flex items-center justify-center cursor-pointer harmony-icon-press harmony-icon-stagger ${
                  isDark
                    ? 'bg-white/95 text-[#0F172A] shadow-sm'
                    : `${moduleSurface} text-white`
                }`}
                style={{ animationDelay: '115ms' }}
              >
                <Moon className="h-6 w-6" />
              </button>
            </div>

            {/* Screen Mirroring wide pill */}
            <button
              type="button"
              onClick={() => {
                setMirroring((v) => {
                  const next = !v;
                  showNotice(next ? 'Searching for displays…' : 'Screen Mirroring Off');
                  return next;
                });
              }}
              className={`h-[54px] rounded-[22px] px-3.5 flex items-center gap-2.5 text-left cursor-pointer harmony-press harmony-icon-stagger ${
                mirroring ? 'bg-white/95 text-[#0F172A]' : `${moduleSurface} text-white`
              }`}
              style={{ animationDelay: '140ms' }}
            >
              <Cast className="h-5 w-5 shrink-0" />
              <span className="text-[11.5px] font-semibold leading-tight">
                Screen Mirroring
              </span>
            </button>

            {/* Focus wide pill */}
            <button
              type="button"
              onClick={() => {
                setFocusOn((v) => {
                  const next = !v;
                  showNotice(next ? 'Do Not Disturb: On' : 'Do Not Disturb: Off');
                  return next;
                });
              }}
              className={`h-[54px] rounded-[22px] px-3.5 flex items-center gap-2.5 text-left cursor-pointer harmony-press harmony-icon-stagger ${
                focusOn ? 'bg-white/95 text-[#5E5CE6]' : `${moduleSurface} text-white`
              }`}
              style={{ animationDelay: '165ms' }}
            >
              <span
                className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 ${
                  focusOn ? 'bg-[#5E5CE6]/15 text-[#5E5CE6]' : 'bg-white/18 text-white'
                }`}
              >
                <Moon className="h-4 w-4 fill-current" />
              </span>
              <span className="text-[12px] font-semibold leading-tight">
                {focusOn ? 'Do Not Disturb' : 'Focus'}
              </span>
            </button>
          </div>

          {/* Tall Vertical Brightness & Volume Capsules */}
          <div className="grid grid-cols-2 gap-3.5 h-full harmony-icon-stagger" style={{ animationDelay: '130ms' }}>
            <IosVerticalSlider
              value={brightness}
              min={0.35}
              max={1}
              label="Brightness"
              onChange={onChangeBrightness}
              icon={<Sun className="h-5 w-5" />}
            />
            <IosVerticalSlider
              value={volume}
              min={0}
              max={1}
              label="Volume"
              onChange={onChangeVolume}
              icon={volumeIcon}
            />
          </div>
        </div>

        {/* Row 3: Classic iOS Quick Utility Modules (Flashlight, Timer, Calculator, Camera) */}
        <div className="grid grid-cols-4 gap-3.5">
          <button
            type="button"
            aria-label="Flashlight"
            onClick={() => {
              setTorchOn((v) => {
                const next = !v;
                showNotice(next ? 'Flashlight: On' : 'Flashlight: Off');
                return next;
              });
            }}
            className={`aspect-square rounded-[22px] flex items-center justify-center cursor-pointer harmony-icon-press harmony-icon-stagger ${
              torchOn
                ? 'bg-white/95 text-[#007AFF] shadow-sm'
                : `${moduleSurface} text-white`
            }`}
            style={{ animationDelay: '190ms' }}
          >
            <Flashlight className="h-6 w-6" />
          </button>

          <button
            type="button"
            aria-label="Timer"
            onClick={() => {
              if (onOpenApp) onOpenApp('clock');
              else showNotice('Opens Clock Timer');
            }}
            className={`aspect-square rounded-[22px] flex items-center justify-center text-white cursor-pointer harmony-icon-press harmony-icon-stagger ${moduleSurface}`}
            style={{ animationDelay: '215ms' }}
          >
            <Timer className="h-6 w-6" />
          </button>

          <button
            type="button"
            aria-label="Calculator"
            onClick={() => {
              if (onOpenApp) onOpenApp('calculator');
              else showNotice('Opens Calculator');
            }}
            className={`aspect-square rounded-[22px] flex items-center justify-center text-white cursor-pointer harmony-icon-press harmony-icon-stagger ${moduleSurface}`}
            style={{ animationDelay: '240ms' }}
          >
            <Calculator className="h-6 w-6" />
          </button>

          <button
            type="button"
            aria-label="Camera"
            onClick={() => {
              if (onOpenApp) onOpenApp('camera');
              else showNotice('Opens Camera');
            }}
            className={`aspect-square rounded-[22px] flex items-center justify-center text-white cursor-pointer harmony-icon-press harmony-icon-stagger ${moduleSurface}`}
            style={{ animationDelay: '265ms' }}
          >
            <Camera className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Bottom iOS Home Grabber */}
      <div className="pt-4 flex justify-center">
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss Control Center"
          className="h-1.5 w-28 rounded-full bg-white/45 hover:bg-white/75 transition-colors cursor-pointer"
        />
      </div>
    </div>
  );
}

interface NotificationCenterShadeProps {
  config: GlassConfig;
  accessGranted: boolean;
  notifications: PreviewNotification[];
  onGrantAccess: () => void;
  onDismiss: (id: string) => void;
  onClearAll: () => void;
  onClose: () => void;
}

export function NotificationCenterShade({
  config,
  accessGranted,
  notifications,
  onGrantAccess,
  onDismiss,
  onClearAll,
  onClose,
}: NotificationCenterShadeProps) {
  const isDark = config.mode === 'dark';
  const primaryText = isDark ? 'text-slate-100' : 'text-slate-900';
  const secondaryText = isDark ? 'text-slate-300' : 'text-slate-700';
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
          <h2 className={`text-lg font-semibold ${primaryText}`}>Notifications</h2>
          <p className={`text-[11px] ${mutedText}`}>
            {accessGranted
              ? `${notifications.length} active · NotificationListenerService`
              : 'Tier B · Notification Access required'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {accessGranted && notifications.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              aria-label="Clear all notifications"
              className={`h-9 w-9 rounded-full flex items-center justify-center cursor-pointer ${
                isDark ? 'bg-white/10 text-white' : 'bg-slate-900/10 text-slate-900'
              }`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Notification Center"
            className={`h-9 w-9 rounded-full flex items-center justify-center cursor-pointer ${
              isDark ? 'bg-white/10 text-white' : 'bg-slate-900/10 text-slate-900'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {!accessGranted ? (
        <LiquidGlassSurface config={config} tier="regular" radiusOverride={24} className="p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <Bell className="h-4 w-4" />
            </span>
            <h3 className={`text-sm font-semibold ${primaryText}`}>Enable Notification Access</h3>
          </div>
          <p className={`text-xs leading-relaxed ${secondaryText}`}>
            On Android, reading live notifications requires explicit user approval inside Notification Access settings (non-root Tier B API).
          </p>
          <button
            type="button"
            onClick={onGrantAccess}
            className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 text-xs font-semibold text-white cursor-pointer hover:bg-sky-700 transition-colors"
          >
            <Check className="h-4 w-4" />
            Simulate Granting Access
          </button>
        </LiquidGlassSurface>
      ) : notifications.length === 0 ? (
        <LiquidGlassSurface config={config} tier="thin" radiusOverride={24} className="p-5 text-center">
          <p className={`text-sm font-semibold ${primaryText}`}>All caught up</p>
          <p className={`text-xs mt-1 ${mutedText}`}>No active notifications right now.</p>
        </LiquidGlassSurface>
      ) : (
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5">
          {notifications.map((n) => (
            <LiquidGlassSurface key={n.id} config={config} tier="regular" radiusOverride={22} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[11px] font-medium ${mutedText}`}>
                  {n.app} · {n.time}
                </span>
                <button
                  type="button"
                  onClick={() => onDismiss(n.id)}
                  aria-label={`Dismiss ${n.title}`}
                  className={`cursor-pointer opacity-70 hover:opacity-100 ${mutedText}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className={`mt-1 text-sm font-semibold ${primaryText}`}>{n.title}</p>
              <p className={`mt-0.5 text-xs leading-relaxed ${secondaryText}`}>{n.body}</p>
            </LiquidGlassSurface>
          ))}
        </div>
      )}
    </div>
  );
}
