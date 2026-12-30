import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  CloudRain,
  CloudSun,
  Delete,
  Folder,
  Mail,
  MapPin,
  Pause,
  Phone,
  PhoneOff,
  Play,
  Plus,
  RotateCcw,
  Send,
  SkipBack,
  SkipForward,
  Sun,
  Trash2,
} from 'lucide-react';
import { GlassConfig, WALLPAPER_PRESETS } from '../data/liquidData';
import { LiquidGlassSurface } from './GlassPrimitives';
import { SafariBrowserApp } from './SafariBrowserApp';
import { IosPhotosApp } from './IosPhotosApp';

interface MiniAppProps {
  config: GlassConfig;
  appId: string;
  onClose: () => void;
}

export function isBuiltInMiniApp(appId: string): boolean {
  return (
    appId === 'calculator' ||
    appId === 'notes' ||
    appId === 'clock' ||
    appId === 'weather' ||
    appId === 'music' ||
    appId === 'phone' ||
    appId === 'calendar' ||
    appId === 'messages' ||
    appId === 'camera' ||
    appId === 'photos' ||
    appId === 'browser' ||
    appId === 'mail' ||
    appId === 'maps' ||
    appId === 'compass' ||
    appId === 'files'
  );
}

export function MiniAppHost({ config, appId, onClose }: MiniAppProps) {
  if (appId === 'calculator') return <CalculatorMiniApp onClose={onClose} />;
  if (appId === 'notes') return <NotesMiniApp config={config} onClose={onClose} />;
  if (appId === 'clock') return <ClockMiniApp config={config} onClose={onClose} />;
  if (appId === 'weather') return <WeatherMiniApp config={config} onClose={onClose} />;
  if (appId === 'music') return <MusicMiniApp config={config} onClose={onClose} />;
  if (appId === 'phone') return <PhoneMiniApp config={config} onClose={onClose} />;
  if (appId === 'calendar') return <CalendarMiniApp config={config} onClose={onClose} />;
  if (appId === 'messages') return <MessagesMiniApp config={config} onClose={onClose} />;
  if (appId === 'camera') return <CameraMiniApp config={config} onClose={onClose} />;
  if (appId === 'photos') return <IosPhotosApp config={config} onClose={onClose} />;
  if (appId === 'browser') return <SafariBrowserApp config={config} onClose={onClose} />;
  if (appId === 'mail') return <MailMiniApp config={config} onClose={onClose} />;
  if (appId === 'maps') return <MapsMiniApp config={config} onClose={onClose} />;
  if (appId === 'compass') return <CompassMiniApp onClose={onClose} />;
  if (appId === 'files') return <FilesMiniApp config={config} onClose={onClose} />;
  return null;
}

function MiniAppBackButton({ onClose, light }: { onClose: () => void; light?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClose}
      className={`inline-flex items-center gap-0.5 rounded-full px-2.5 py-1 text-xs font-semibold cursor-pointer transition-opacity hover:opacity-80 ${
        light ? 'bg-white/15 text-white' : 'bg-slate-900/10 text-slate-900'
      }`}
    >
      <ChevronLeft className="h-3.5 w-3.5" />
      Home
    </button>
  );
}

/* ---------------- iOS-Style Calculator ---------------- */

function CalculatorMiniApp({ onClose }: { onClose: () => void }) {
  const [display, setDisplay] = useState('0');
  const [accumulator, setAccumulator] = useState<number | null>(null);
  const [pendingOp, setPendingOp] = useState<'+' | '-' | '×' | '÷' | null>(null);
  const [freshInput, setFreshInput] = useState(true);

  const compute = (a: number, b: number, op: '+' | '-' | '×' | '÷'): number => {
    if (op === '+') return a + b;
    if (op === '-') return a - b;
    if (op === '×') return a * b;
    return b === 0 ? NaN : a / b;
  };

  const formatNum = (val: number) => {
    if (!Number.isFinite(val)) return 'Error';
    const str = Number(val.toPrecision(9)).toString();
    return str.length > 10 ? val.toExponential(4) : str;
  };

  const pressDigit = (d: string) => {
    if (display === 'Error' || freshInput) {
      setDisplay(d === '.' ? '0.' : d);
      setFreshInput(false);
      return;
    }
    if (d === '.' && display.includes('.')) return;
    if (display.length >= 10) return;
    setDisplay(display === '0' && d !== '.' ? d : display + d);
  };

  const pressOp = (op: '+' | '-' | '×' | '÷') => {
    const current = Number(display);
    if (accumulator !== null && pendingOp && !freshInput) {
      const next = compute(accumulator, current, pendingOp);
      setAccumulator(next);
      setDisplay(formatNum(next));
    } else {
      setAccumulator(current);
    }
    setPendingOp(op);
    setFreshInput(true);
  };

  const pressEquals = () => {
    if (accumulator === null || !pendingOp) return;
    const next = compute(accumulator, Number(display), pendingOp);
    setDisplay(formatNum(next));
    setAccumulator(null);
    setPendingOp(null);
    setFreshInput(true);
  };

  const pressClear = () => {
    setDisplay('0');
    setAccumulator(null);
    setPendingOp(null);
    setFreshInput(true);
  };

  const pressSign = () => {
    const val = Number(display);
    if (!Number.isFinite(val) || val === 0) return;
    setDisplay(formatNum(-val));
  };

  const pressPercent = () => {
    const val = Number(display);
    if (!Number.isFinite(val)) return;
    setDisplay(formatNum(val / 100));
  };

  const keys: { label: string; kind: 'util' | 'op' | 'num' | 'zero'; action: () => void }[] = [
    { label: 'AC', kind: 'util', action: pressClear },
    { label: '+/-', kind: 'util', action: pressSign },
    { label: '%', kind: 'util', action: pressPercent },
    { label: '÷', kind: 'op', action: () => pressOp('÷') },
    { label: '7', kind: 'num', action: () => pressDigit('7') },
    { label: '8', kind: 'num', action: () => pressDigit('8') },
    { label: '9', kind: 'num', action: () => pressDigit('9') },
    { label: '×', kind: 'op', action: () => pressOp('×') },
    { label: '4', kind: 'num', action: () => pressDigit('4') },
    { label: '5', kind: 'num', action: () => pressDigit('5') },
    { label: '6', kind: 'num', action: () => pressDigit('6') },
    { label: '-', kind: 'op', action: () => pressOp('-') },
    { label: '1', kind: 'num', action: () => pressDigit('1') },
    { label: '2', kind: 'num', action: () => pressDigit('2') },
    { label: '3', kind: 'num', action: () => pressDigit('3') },
    { label: '+', kind: 'op', action: () => pressOp('+') },
    { label: '0', kind: 'zero', action: () => pressDigit('0') },
    { label: '.', kind: 'num', action: () => pressDigit('.') },
    { label: '=', kind: 'op', action: pressEquals },
  ];

  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-[#0A0A0C] text-white px-5 pt-4 pb-6">
      <div className="flex items-center justify-between">
        <MiniAppBackButton onClose={onClose} light />
        <span className="text-[11px] font-medium text-zinc-400">Calculator</span>
      </div>

      <div className="flex-1 flex flex-col items-end justify-end pb-5 min-h-0">
        {pendingOp && accumulator !== null && (
          <p className="text-xs font-mono text-zinc-500 tabular-nums mb-1">
            {formatNum(accumulator)} {pendingOp}
          </p>
        )}
        <p className="text-[52px] leading-none font-light tracking-[-0.03em] tabular-nums truncate max-w-full">
          {display}
        </p>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {keys.map((key) => {
          const activeOp = key.kind === 'op' && pendingOp === key.label && freshInput;
          const bgClass =
            key.kind === 'util'
              ? 'bg-[#A5A5A5] text-black hover:bg-[#B8B8B8]'
              : key.kind === 'op'
                ? activeOp
                  ? 'bg-white text-[#FF9F0A]'
                  : 'bg-[#FF9F0A] text-white hover:bg-[#FFB340]'
                : 'bg-[#2C2C2E] text-white hover:bg-[#3A3A3C]';
          return (
            <button
              key={key.label}
              type="button"
              onClick={key.action}
              className={`h-[64px] rounded-full text-[24px] font-medium cursor-pointer transition-transform active:scale-95 ${
                key.kind === 'zero' ? 'col-span-2 text-left pl-7' : 'flex items-center justify-center'
              } ${bgClass}`}
            >
              {key.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- Persistent Notes Mini-App ---------------- */

interface NoteItem {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
}

const DEFAULT_NOTES: NoteItem[] = [
  {
    id: 'n1',
    title: 'LUMENOS Ideas',
    body: 'Keep Lock Screen crystal clear over wallpapers.\nFine-tune Fluid spring damping for Control Center.',
    updatedAt: 'Today',
  },
];

function NotesMiniApp({ config, onClose }: { config: GlassConfig; onClose: () => void }) {
  const isDark = config.mode === 'dark';
  const [notes, setNotes] = useState<NoteItem[]>(() => {
    try {
      const saved = window.localStorage.getItem('lumenos_notes_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage access issues
    }
    return DEFAULT_NOTES;
  });
  const [activeId, setActiveId] = useState<string>(notes[0]?.id ?? 'n1');

  useEffect(() => {
    try {
      window.localStorage.setItem('lumenos_notes_v1', JSON.stringify(notes));
    } catch {
      // Ignore storage access issues
    }
  }, [notes]);

  const activeNote = notes.find((n) => n.id === activeId) ?? notes[0];

  const addNote = () => {
    const id = `n-${Date.now()}`;
    const next: NoteItem = { id, title: 'New Note', body: '', updatedAt: 'Just now' };
    setNotes((prev) => [next, ...prev]);
    setActiveId(id);
  };

  const deleteNote = (id: string) => {
    setNotes((prev) => {
      const filtered = prev.filter((n) => n.id !== id);
      if (filtered.length === 0) return DEFAULT_NOTES;
      if (activeId === id) setActiveId(filtered[0].id);
      return filtered;
    });
  };

  const updateActive = (patch: Partial<NoteItem>) => {
    if (!activeNote) return;
    setNotes((prev) =>
      prev.map((n) => (n.id === activeNote.id ? { ...n, ...patch, updatedAt: 'Just now' } : n))
    );
  };

  return (
    <div
      className={`absolute inset-0 z-30 flex flex-col px-4 pt-4 pb-5 ${
        isDark ? 'bg-[#121214] text-white' : 'bg-[#FFFDF5] text-slate-900'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <MiniAppBackButton onClose={onClose} light={isDark} />
        <span className="text-xs font-semibold text-amber-500">Notes</span>
        <button
          type="button"
          onClick={addNote}
          aria-label="Create note"
          className="h-8 w-8 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 flex items-center justify-center cursor-pointer"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-2">
        {notes.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => setActiveId(n.id)}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              n.id === activeNote?.id
                ? 'bg-amber-400 text-slate-950'
                : isDark
                  ? 'bg-white/10 text-slate-300'
                  : 'bg-amber-100/70 text-slate-700'
            }`}
          >
            {n.title || 'Untitled'}
          </button>
        ))}
      </div>

      {activeNote && (
        <div
          className={`flex-1 flex flex-col rounded-2xl border p-4 min-h-0 ${
            isDark ? 'bg-white/5 border-white/10' : 'bg-white border-amber-200/70'
          }`}
        >
          <div className="flex items-center gap-2 mb-2">
            <input
              type="text"
              value={activeNote.title}
              onChange={(e) => updateActive({ title: e.target.value })}
              placeholder="Title"
              className="flex-1 bg-transparent text-lg font-bold outline-none"
            />
            {notes.length > 1 && (
              <button
                type="button"
                onClick={() => deleteNote(activeNote.id)}
                aria-label="Delete note"
                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
          <p className="text-[11px] opacity-50 mb-3">{activeNote.updatedAt} · Saved locally</p>
          <textarea
            value={activeNote.body}
            onChange={(e) => updateActive({ body: e.target.value })}
            placeholder="Start typing…"
            className="flex-1 w-full bg-transparent text-sm leading-relaxed outline-none resize-none"
          />
        </div>
      )}
    </div>
  );
}

/* ---------------- Clock & Live Stopwatch ---------------- */

function ClockMiniApp({ config, onClose }: { config: GlassConfig; onClose: () => void }) {
  const isDark = config.mode === 'dark';
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);

  useEffect(() => {
    if (!running) return;
    const start = Date.now() - elapsedMs;
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - start);
    }, 50);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const formatMs = (ms: number) => {
    const mins = String(Math.floor(ms / 60000)).padStart(2, '0');
    const secs = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
    const cs = String(Math.floor((ms % 1000) / 10)).padStart(2, '0');
    return `${mins}:${secs}.${cs}`;
  };

  return (
    <div
      className={`absolute inset-0 z-30 flex flex-col px-5 pt-4 pb-6 ${
        isDark ? 'bg-[#09090B] text-white' : 'bg-[#F2F2F7] text-slate-900'
      }`}
    >
      <div className="flex items-center justify-between">
        <MiniAppBackButton onClose={onClose} light={isDark} />
        <span className="text-xs font-semibold text-[#FF9F0A]">Stopwatch</span>
      </div>

      <div className="py-12 text-center">
        <p className="text-[48px] font-light tracking-[-0.03em] font-mono tabular-nums">
          {formatMs(elapsedMs)}
        </p>
      </div>

      <div className="flex items-center justify-between px-4 mb-6">
        <button
          type="button"
          onClick={() => {
            if (running) setLaps((prev) => [elapsedMs, ...prev.slice(0, 5)]);
            else {
              setElapsedMs(0);
              setLaps([]);
            }
          }}
          className={`h-[68px] w-[68px] rounded-full text-xs font-semibold cursor-pointer transition-transform active:scale-95 flex items-center justify-center ${
            isDark ? 'bg-zinc-800 text-zinc-200' : 'bg-white text-slate-800 shadow-sm'
          }`}
        >
          {running ? 'Lap' : <RotateCcw className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => setRunning((v) => !v)}
          className={`h-[68px] w-[68px] rounded-full text-xs font-semibold text-white cursor-pointer transition-transform active:scale-95 flex items-center justify-center ${
            running ? 'bg-[#FF453A]' : 'bg-[#30D158]'
          }`}
        >
          {running ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2">
        {laps.map((lap, idx) => (
          <LiquidGlassSurface
            key={`${lap}-${idx}`}
            config={config}
            tier="ultra-thin"
            radiusOverride={14}
            className="px-4 py-2.5 flex items-center justify-between text-xs"
          >
            <span className="opacity-70">Lap {laps.length - idx}</span>
            <span className="font-mono font-semibold tabular-nums">{formatMs(lap)}</span>
          </LiquidGlassSurface>
        ))}
        {laps.length === 0 && (
          <p className="text-center text-xs opacity-50 pt-6">Press Start to record elapsed time.</p>
        )}
      </div>
    </div>
  );
}

/* ---------------- Weather Forecast Mini-App ---------------- */

function WeatherMiniApp({ config, onClose }: { config: GlassConfig; onClose: () => void }) {
  const hourly = [
    { label: 'Now', temp: '21°', icon: CloudSun },
    { label: '12p', temp: '23°', icon: Sun },
    { label: '3p', temp: '24°', icon: Sun },
    { label: '6p', temp: '20°', icon: CloudSun },
    { label: '9p', temp: '17°', icon: CloudRain },
  ];

  const days = [
    { day: 'Today', low: 15, high: 24, icon: CloudSun },
    { day: 'Thu', low: 14, high: 22, icon: Sun },
    { day: 'Fri', low: 13, high: 19, icon: CloudRain },
    { day: 'Sat', low: 15, high: 23, icon: Sun },
    { day: 'Sun', low: 16, high: 25, icon: CloudSun },
  ];

  return (
    <div
      className="absolute inset-0 z-30 flex flex-col px-4 pt-4 pb-5 text-white overflow-y-auto"
      style={{
        background:
          config.mode === 'dark'
            ? 'linear-gradient(180deg, #0E1F3A 0%, #1B3558 52%, #0A1426 100%)'
            : 'linear-gradient(180deg, #2563EB 0%, #3B82F6 50%, #60A5FA 100%)',
      }}
    >
      <div className="flex items-center justify-between">
        <MiniAppBackButton onClose={onClose} light />
        <span className="text-[11px] font-medium opacity-80">Weather</span>
      </div>

      <div className="py-7 text-center">
        <p className="text-lg font-medium tracking-[-0.01em]">San Francisco</p>
        <p className="text-[64px] leading-none font-extralight tracking-[-0.04em] tabular-nums mt-1">
          21°
        </p>
        <p className="text-xs font-medium opacity-90 mt-1.5">Mostly Clear · H:24° L:15°</p>
      </div>

      <div className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 p-3.5 mb-3">
        <p className="text-[10px] font-semibold uppercase tracking-wider opacity-75 mb-3">
          Hourly Forecast
        </p>
        <div className="grid grid-cols-5 gap-2 text-center">
          {hourly.map((slot) => {
            const Icon = slot.icon;
            return (
              <div key={slot.label} className="flex flex-col items-center gap-1.5">
                <span className="text-[11px] opacity-85">{slot.label}</span>
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="text-xs font-semibold tabular-nums">{slot.temp}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 p-3.5 space-y-2.5">
        <p className="text-[10px] font-semibold uppercase tracking-wider opacity-75">
          5-Day Forecast
        </p>
        {days.map((d) => {
          const Icon = d.icon;
          return (
            <div key={d.day} className="flex items-center justify-between text-xs">
              <span className="w-12 font-semibold">{d.day}</span>
              <Icon className="h-4 w-4 opacity-90" aria-hidden="true" />
              <div className="flex items-center gap-2 tabular-nums">
                <span className="opacity-65">{d.low}°</span>
                <div className="w-16 h-1.5 rounded-full bg-white/25 overflow-hidden">
                  <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-sky-200 to-amber-300" />
                </div>
                <span className="font-semibold">{d.high}°</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- Now Playing Music Mini-App ---------------- */

const MUSIC_TRACKS = [
  { title: 'Glacier Drift', artist: 'Kaito Sato', album: 'Glass Horizons', durationSec: 214, gradient: 'from-sky-400 via-indigo-500 to-violet-600' },
  { title: 'Silver Rain', artist: 'Noa Mercer', album: 'Quiet Reflections', durationSec: 196, gradient: 'from-rose-400 via-pink-500 to-fuchsia-600' },
  { title: 'Glass Horizon', artist: 'Sora Hale', album: 'Northern Optics', durationSec: 242, gradient: 'from-teal-400 via-cyan-500 to-blue-600' },
];

function MusicMiniApp({ config, onClose }: { config: GlassConfig; onClose: () => void }) {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(64);
  const track = MUSIC_TRACKS[idx];

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setProgress((p) => {
        if (p + 1 >= track.durationSec) {
          setIdx((i) => (i + 1) % MUSIC_TRACKS.length);
          return 0;
        }
        return p + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing, track.durationSec]);

  const fmt = (sec: number) =>
    `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <div
      className="absolute inset-0 z-30 flex flex-col px-5 pt-4 pb-6 text-white"
      style={{
        background:
          config.mode === 'dark'
            ? 'linear-gradient(180deg, #1E132B 0%, #0F121D 60%, #08090F 100%)'
            : 'linear-gradient(180deg, #3B2F63 0%, #24213E 58%, #151424 100%)',
      }}
    >
      <div className="flex items-center justify-between">
        <MiniAppBackButton onClose={onClose} light />
        <span className="text-[11px] font-medium opacity-75">Now Playing</span>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center py-4 min-h-0">
        <div
          className={`w-[210px] h-[210px] rounded-[28px] bg-gradient-to-br ${track.gradient} shadow-[0_24px_50px_-14px_rgba(0,0,0,0.55)] transition-transform duration-300 ${
            playing ? 'scale-100' : 'scale-[0.92]'
          }`}
        />
        <div className="w-full mt-6">
          <p className="text-lg font-bold tracking-[-0.02em] truncate">{track.title}</p>
          <p className="text-xs opacity-70 truncate">
            {track.artist} · {track.album}
          </p>
        </div>

        <div className="w-full mt-4">
          <input
            type="range"
            min={0}
            max={track.durationSec}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            aria-label="Track progress"
            className="liquid-range w-full"
          />
          <div className="flex justify-between text-[10px] font-mono tabular-nums opacity-65 mt-1">
            <span>{fmt(progress)}</span>
            <span>-{fmt(Math.max(0, track.durationSec - progress))}</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-8 mt-5">
          <button
            type="button"
            aria-label="Previous track"
            onClick={() => {
              setIdx((i) => (i - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length);
              setProgress(0);
            }}
            className="p-2 cursor-pointer opacity-85 hover:opacity-100 active:scale-90 transition-transform"
          >
            <SkipBack className="h-6 w-6 fill-current" />
          </button>
          <button
            type="button"
            aria-label={playing ? 'Pause' : 'Play'}
            onClick={() => setPlaying((v) => !v)}
            className="h-14 w-14 rounded-full bg-white text-slate-950 flex items-center justify-center cursor-pointer active:scale-95 transition-transform shadow-lg"
          >
            {playing ? <Pause className="h-6 w-6 fill-current" /> : <Play className="h-6 w-6 fill-current ml-0.5" />}
          </button>
          <button
            type="button"
            aria-label="Next track"
            onClick={() => {
              setIdx((i) => (i + 1) % MUSIC_TRACKS.length);
              setProgress(0);
            }}
            className="p-2 cursor-pointer opacity-85 hover:opacity-100 active:scale-90 transition-transform"
          >
            <SkipForward className="h-6 w-6 fill-current" />
          </button>
        </div>
      </div>

      <div className="space-y-1.5 pt-2 border-t border-white/10">
        {MUSIC_TRACKS.map((item, i) => (
          <button
            key={item.title}
            type="button"
            onClick={() => {
              setIdx(i);
              setProgress(0);
              setPlaying(true);
            }}
            className={`w-full px-3 py-2 rounded-xl flex items-center justify-between text-left text-xs cursor-pointer transition-colors ${
              i === idx ? 'bg-white/15 font-semibold' : 'opacity-65 hover:opacity-100'
            }`}
          >
            <span className="truncate">{item.title}</span>
            <span className="text-[11px] opacity-70 ml-2 shrink-0">{item.artist}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- iOS-Style Phone Dialer ---------------- */

const DIAL_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

function PhoneMiniApp({ config, onClose }: { config: GlassConfig; onClose: () => void }) {
  const isDark = config.mode === 'dark';
  const [number, setNumber] = useState('');
  const [inCall, setInCall] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);

  useEffect(() => {
    if (!inCall) return;
    const id = window.setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [inCall]);

  const callLabel = `${String(Math.floor(callSeconds / 60)).padStart(2, '0')}:${String(
    callSeconds % 60
  ).padStart(2, '0')}`;

  if (inCall) {
    return (
      <div className="absolute inset-0 z-30 flex flex-col items-center justify-between px-6 py-12 text-white bg-gradient-to-b from-slate-800 via-slate-900 to-black">
        <div className="text-center mt-8">
          <p className="text-xs font-medium opacity-65">Simulated Call</p>
          <p className="text-3xl font-semibold mt-2 tabular-nums tracking-[-0.02em]">
            {number || 'Unknown'}
          </p>
          <p className="text-sm font-mono opacity-80 mt-2 tabular-nums">{callLabel}</p>
        </div>

        <button
          type="button"
          aria-label="End call"
          onClick={() => {
            setInCall(false);
            setCallSeconds(0);
          }}
          className="h-16 w-16 rounded-full bg-[#FF3B30] text-white flex items-center justify-center cursor-pointer active:scale-95 transition-transform shadow-lg"
        >
          <PhoneOff className="h-6 w-6" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`absolute inset-0 z-30 flex flex-col px-6 pt-4 pb-6 ${
        isDark ? 'bg-[#09090B] text-white' : 'bg-[#F2F2F7] text-slate-900'
      }`}
    >
      <div className="flex items-center justify-between">
        <MiniAppBackButton onClose={onClose} light={isDark} />
        <span className="text-xs font-semibold opacity-70">Keypad</span>
      </div>

      <div className="h-24 flex items-center justify-center px-2">
        <p className="text-[32px] font-light tabular-nums tracking-[-0.02em] truncate">
          {number || 'Enter number'}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-x-5 gap-y-3.5 max-w-[264px] mx-auto">
        {DIAL_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setNumber((prev) => (prev.length < 15 ? prev + key : prev))}
            className={`h-[66px] w-[66px] rounded-full text-[26px] font-medium cursor-pointer transition-transform active:scale-92 flex items-center justify-center ${
              isDark
                ? 'bg-[#2C2C2E] text-white hover:bg-[#3A3A3C]'
                : 'bg-white text-slate-900 shadow-sm hover:bg-slate-50'
            }`}
          >
            {key}
          </button>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-center gap-8">
        <div className="w-12" />
        <button
          type="button"
          aria-label="Start simulated call"
          onClick={() => {
            if (!number) setNumber('555-0194');
            setCallSeconds(0);
            setInCall(true);
          }}
          className="h-[66px] w-[66px] rounded-full bg-[#34C759] text-white flex items-center justify-center cursor-pointer active:scale-95 transition-transform shadow-md"
        >
          <Phone className="h-6 w-6 fill-current" />
        </button>
        <button
          type="button"
          aria-label="Backspace"
          onClick={() => setNumber((prev) => prev.slice(0, -1))}
          className="w-12 h-12 flex items-center justify-center cursor-pointer opacity-70 hover:opacity-100"
        >
          <Delete className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

/* ---------------- Interactive Calendar Mini-App ---------------- */

const DECEMBER_EVENTS: Record<number, { time: string; title: string; color: string }[]> = {
  30: [
    { time: '10:00 AM', title: 'Design Sync', color: '#007AFF' },
    { time: '2:30 PM', title: 'Prototype Review', color: '#34C759' },
  ],
  31: [{ time: '7:00 PM', title: 'Year-End Dinner', color: '#FF9500' }],
  28: [{ time: '11:00 AM', title: 'Glass Shader Check', color: '#5856D6' }],
};

function CalendarMiniApp({ config, onClose }: { config: GlassConfig; onClose: () => void }) {
  const isDark = config.mode === 'dark';
  const [selectedDay, setSelectedDay] = useState(30);
  const events = DECEMBER_EVENTS[selectedDay] ?? [];
  // Dec 2026 starts on Tuesday (offset 2 blanks for Sun/Mon).
  const blanks = [0, 1];
  const days = Array.from({ length: 31 }, (_, i) => i + 1);

  return (
    <div
      className={`absolute inset-0 z-30 flex flex-col px-4 pt-4 pb-5 ${
        isDark ? 'bg-[#0B0B0D] text-white' : 'bg-[#F2F2F7] text-slate-900'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <MiniAppBackButton onClose={onClose} light={isDark} />
        <span className="text-xs font-semibold text-[#FF3B30]">December 2026</span>
      </div>

      <div
        className={`rounded-2xl p-3.5 ${
          isDark ? 'bg-[#1C1C1E]' : 'bg-white shadow-sm'
        }`}
      >
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold opacity-50 mb-2">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <span key={`${d}-${i}`}>{d}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {blanks.map((b) => (
            <div key={`b-${b}`} />
          ))}
          {days.map((day) => {
            const isSelected = day === selectedDay;
            const isToday = day === 30;
            const hasEvent = Boolean(DECEMBER_EVENTS[day]);
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`relative h-8 w-8 mx-auto rounded-full text-xs font-medium tabular-nums flex items-center justify-center cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-[#FF3B30] text-white font-semibold'
                    : isToday
                      ? 'text-[#FF3B30] font-bold'
                      : isDark
                        ? 'text-slate-200 hover:bg-white/10'
                        : 'text-slate-800 hover:bg-slate-100'
                }`}
              >
                {day}
                {hasEvent && !isSelected && (
                  <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-[#FF3B30]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex-1 overflow-y-auto space-y-2">
        <p className="text-xs font-semibold opacity-65 px-1">
          Dec {selectedDay} Agenda
        </p>
        {events.map((ev) => (
          <div
            key={ev.title}
            className={`rounded-2xl px-3.5 py-3 flex items-center gap-3 ${
              isDark ? 'bg-[#1C1C1E]' : 'bg-white shadow-sm'
            }`}
          >
            <span
              className="h-8 w-1 rounded-full shrink-0"
              style={{ backgroundColor: ev.color }}
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate">{ev.title}</p>
              <p className="text-[11px] opacity-60 tabular-nums">{ev.time}</p>
            </div>
          </div>
        ))}
        {events.length === 0 && (
          <p className="text-xs opacity-50 text-center pt-6">No scheduled events.</p>
        )}
      </div>
    </div>
  );
}

/* ---------------- iOS-Style Messages Mini-App ---------------- */

interface ChatMessage {
  id: string;
  text: string;
  fromMe: boolean;
}

const DEFAULT_MESSAGES: ChatMessage[] = [
  { id: 'm1', text: 'The new transparent lock screen looks super crisp!', fromMe: false },
  { id: 'm2', text: 'Thanks — tuned the glass clock contrast and inline widgets.', fromMe: true },
  { id: 'm3', text: 'Send over the Android Studio build notes when ready.', fromMe: false },
];

function MessagesMiniApp({ config, onClose }: { config: GlassConfig; onClose: () => void }) {
  const isDark = config.mode === 'dark';
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = window.localStorage.getItem('lumenos_messages_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage access issues
    }
    return DEFAULT_MESSAGES;
  });
  const [draft, setDraft] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem('lumenos_messages_v1', JSON.stringify(messages));
    } catch {
      // Ignore storage access issues
    }
  }, [messages]);

  const sendMessage = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    setMessages((prev) => [...prev, { id: `m-${Date.now()}`, text: trimmed, fromMe: true }]);
    setDraft('');
  };

  return (
    <div
      className={`absolute inset-0 z-30 flex flex-col pt-4 pb-4 ${
        isDark ? 'bg-[#09090B] text-white' : 'bg-white text-slate-900'
      }`}
    >
      <div
        className={`flex items-center justify-between px-4 pb-3 border-b ${
          isDark ? 'border-white/10' : 'border-slate-200'
        }`}
      >
        <MiniAppBackButton onClose={onClose} light={isDark} />
        <div className="text-center">
          <p className="text-xs font-semibold">Maya Lin</p>
          <p className="text-[10px] opacity-55">LUMENOS Thread</p>
        </div>
        <div className="w-12" />
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.fromMe ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[78%] rounded-[18px] px-3.5 py-2 text-xs leading-relaxed ${
                msg.fromMe
                  ? 'bg-[#007AFF] text-white rounded-br-[6px]'
                  : isDark
                    ? 'bg-[#262629] text-white rounded-bl-[6px]'
                    : 'bg-[#E9E9EB] text-slate-900 rounded-bl-[6px]'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="px-4 pt-2 flex items-center gap-2"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Message"
          className={`flex-1 rounded-full border px-3.5 py-2 text-xs outline-none ${
            isDark
              ? 'bg-white/10 border-white/15 text-white placeholder:text-slate-400'
              : 'bg-slate-100 border-slate-200 text-slate-900 placeholder:text-slate-500'
          }`}
        />
        <button
          type="submit"
          aria-label="Send message"
          className="h-8 w-8 rounded-full bg-[#007AFF] text-white flex items-center justify-center cursor-pointer active:scale-95 transition-transform shrink-0"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}

/* ---------------- Optical Camera Viewfinder Mini-App ---------------- */

function CameraMiniApp({ config, onClose }: { config: GlassConfig; onClose: () => void }) {
  const [mode, setMode] = useState<'PORTRAIT' | 'PHOTO' | 'VIDEO'>('PHOTO');
  const [zoom, setZoom] = useState<'0.5×' | '1×' | '2×'>('1×');
  const [flash, setFlash] = useState(false);
  const [shots, setShots] = useState(0);

  const preset =
    WALLPAPER_PRESETS.find((w) => w.id === config.wallpaperId) ?? WALLPAPER_PRESETS[0];
  const scale = zoom === '0.5×' ? 1.0 : zoom === '1×' ? 1.18 : 1.48;

  const triggerShutter = () => {
    setFlash(true);
    setShots((n) => n + 1);
    window.setTimeout(() => setFlash(false), 180);
  };

  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-black text-white pt-4 pb-6 px-4">
      <div className="flex items-center justify-between mb-3">
        <MiniAppBackButton onClose={onClose} light />
        <span className="text-[11px] font-mono tabular-nums opacity-70">
          {shots > 0 ? `${shots} captured` : 'Preview'}
        </span>
      </div>

      {/* Viewfinder */}
      <div className="relative flex-1 rounded-[26px] overflow-hidden bg-zinc-900">
        <img
          src={preset.imageUrl}
          alt="Camera viewfinder preview"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-300"
          style={{ transform: `scale(${scale})` }}
        />
        {flash && <div className="absolute inset-0 bg-white/85 pointer-events-none" />}
        <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-2">
          {(['0.5×', '1×', '2×'] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setZoom(level)}
              className={`h-8 w-8 rounded-full text-[11px] font-semibold backdrop-blur-md cursor-pointer transition-colors ${
                zoom === level
                  ? 'bg-black/75 text-[#FFD60A] border border-white/25'
                  : 'bg-black/45 text-white/90'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Mode Strip */}
      <div className="flex items-center justify-center gap-5 py-3.5 text-[11px] font-semibold tracking-wide">
        {(['PORTRAIT', 'PHOTO', 'VIDEO'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`cursor-pointer transition-colors ${
              mode === m ? 'text-[#FFD60A]' : 'text-white/55'
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Shutter Row */}
      <div className="flex items-center justify-center pb-1">
        <button
          type="button"
          aria-label="Capture photo"
          onClick={triggerShutter}
          className="h-[68px] w-[68px] rounded-full border-[3px] border-white p-1 cursor-pointer active:scale-92 transition-transform"
        >
          <span
            className={`block h-full w-full rounded-full ${
              mode === 'VIDEO' ? 'bg-[#FF453A]' : 'bg-white'
            }`}
          />
        </button>
      </div>
    </div>
  );
}

/* ---------------- iOS-Style Mail Mini-App ---------------- */

interface MailItem {
  id: string;
  sender: string;
  subject: string;
  preview: string;
  time: string;
  unread: boolean;
}

const INITIAL_MAIL: MailItem[] = [
  {
    id: 'e1',
    sender: 'Design Review',
    subject: 'Transparent Lock Screen Approved',
    preview: 'The sharp wallpaper behind the 92px bold clock and inline complications passed review.',
    time: '09:32',
    unread: true,
  },
  {
    id: 'e2',
    sender: 'Android Build Bot',
    subject: 'LUMENOS v1.0.0 Ready for Studio',
    preview: 'All 12 Gradle modules are declared in settings.gradle.kts with API 26–35 compatibility.',
    time: 'Yesterday',
    unread: true,
  },
  {
    id: 'e3',
    sender: 'System Architecture',
    subject: 'Non-Root Tier Boundaries Note',
    preview: 'Keyguard replacement and protected SystemUI bars remain clearly documented as Tier C.',
    time: 'Mon',
    unread: false,
  },
];

function MailMiniApp({ config, onClose }: { config: GlassConfig; onClose: () => void }) {
  const isDark = config.mode === 'dark';
  const [items, setItems] = useState<MailItem[]>(INITIAL_MAIL);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = items.find((m) => m.id === selectedId) ?? null;

  return (
    <div
      className={`absolute inset-0 z-30 flex flex-col pt-4 pb-5 px-4 ${
        isDark ? 'bg-[#09090B] text-white' : 'bg-[#F2F2F7] text-slate-900'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        {selected ? (
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#007AFF] cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Inbox
          </button>
        ) : (
          <MiniAppBackButton onClose={onClose} light={isDark} />
        )}
        <span className="text-xs font-semibold">{selected ? 'Message' : 'Inbox'}</span>
        <Mail className="h-4 w-4 text-[#007AFF]" />
      </div>

      {selected ? (
        <div
          className={`flex-1 rounded-2xl p-4 flex flex-col ${
            isDark ? 'bg-[#1C1C1E]' : 'bg-white shadow-sm'
          }`}
        >
          <p className="text-xs font-semibold text-[#007AFF]">{selected.sender}</p>
          <h3 className="text-base font-bold mt-1">{selected.subject}</h3>
          <p className="text-[11px] opacity-55 mt-0.5">{selected.time}</p>
          <p className="text-xs leading-relaxed opacity-85 mt-4 flex-1">{selected.preview}</p>
          <button
            type="button"
            onClick={() => {
              setItems((prev) => prev.filter((m) => m.id !== selected.id));
              setSelectedId(null);
            }}
            className="mt-4 self-end inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 text-rose-500 px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      ) : (
        <div
          className={`rounded-2xl overflow-hidden divide-y ${
            isDark ? 'bg-[#1C1C1E] divide-white/10' : 'bg-white divide-slate-100 shadow-sm'
          }`}
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setItems((prev) =>
                  prev.map((m) => (m.id === item.id ? { ...m, unread: false } : m))
                );
                setSelectedId(item.id);
              }}
              className="w-full text-left px-4 py-3 flex items-start gap-2.5 cursor-pointer hover:opacity-85 transition-opacity"
            >
              <span
                className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${
                  item.unread ? 'bg-[#007AFF]' : 'bg-transparent'
                }`}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold truncate">{item.sender}</span>
                  <span className="text-[10px] opacity-50 shrink-0 tabular-nums">{item.time}</span>
                </div>
                <p className="text-xs font-medium truncate mt-0.5">{item.subject}</p>
                <p className="text-[11px] opacity-60 line-clamp-2 mt-0.5">{item.preview}</p>
              </div>
            </button>
          ))}
          {items.length === 0 && (
            <p className="p-8 text-center text-xs opacity-50">All caught up.</p>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------- Maps Mini-App ---------------- */

const MAP_PLACES = [
  { name: 'Glass Pavilion', dist: '0.4 km · 5 min walk', x: '28%', y: '34%' },
  { name: 'Civic Plaza', dist: '1.2 km · 4 min drive', x: '68%', y: '28%' },
  { name: 'Marina Pier', dist: '2.1 km · 8 min drive', x: '62%', y: '62%' },
];

function MapsMiniApp({ config, onClose }: { config: GlassConfig; onClose: () => void }) {
  const isDark = config.mode === 'dark';
  const [selected, setSelected] = useState(MAP_PLACES[0]);

  return (
    <div
      className={`absolute inset-0 z-30 flex flex-col ${
        isDark ? 'bg-[#101824] text-white' : 'bg-[#E9F0F6] text-slate-900'
      }`}
    >
      {/* Stylized Street Grid */}
      <div className="relative flex-1 overflow-hidden">
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 320 480" preserveAspectRatio="xMidYMid slice">
          <rect width="320" height="480" fill={isDark ? '#111A28' : '#EBF2F7'} />
          <path d="M0 120 L320 90 M0 240 L320 270 M0 370 L320 330" stroke={isDark ? '#253349' : '#FFFFFF'} strokeWidth="10" />
          <path d="M80 0 L105 480 M210 0 L190 480" stroke={isDark ? '#253349' : '#FFFFFF'} strokeWidth="12" />
          <circle cx="155" cy="248" r="32" fill="#007AFF" fillOpacity="0.14" />
          <circle cx="155" cy="248" r="7" fill="#007AFF" stroke="#FFFFFF" strokeWidth="2.5" />
        </svg>

        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <MiniAppBackButton onClose={onClose} light={isDark} />
        </div>

        {MAP_PLACES.map((place) => {
          const active = place.name === selected.name;
          return (
            <button
              key={place.name}
              type="button"
              onClick={() => setSelected(place)}
              style={{ left: place.x, top: place.y }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer transition-transform ${
                active ? 'scale-110 z-10' : 'opacity-85'
              }`}
            >
              <span className={`h-8 w-8 rounded-full flex items-center justify-center shadow-md ${active ? 'bg-[#FF3B30] text-white' : 'bg-white text-[#FF3B30]'}`}>
                <MapPin className="h-4 w-4" />
              </span>
            </button>
          );
        })}
      </div>

      <div className="p-4">
        <LiquidGlassSurface config={config} tier="thick" radiusOverride={24} className="p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold truncate">{selected.name}</p>
            <p className="text-xs opacity-65 mt-0.5">{selected.dist}</p>
          </div>
          <span className="rounded-xl bg-[#007AFF] text-white px-3 py-1.5 text-xs font-semibold shrink-0">
            Pinned
          </span>
        </LiquidGlassSurface>
      </div>
    </div>
  );
}

/* ---------------- Optical Compass Mini-App ---------------- */

function CompassMiniApp({ onClose }: { onClose: () => void }) {
  const [heading, setHeading] = useState(32);

  const cardinal =
    heading < 23 || heading >= 338
      ? 'N'
      : heading < 68
        ? 'NE'
        : heading < 113
          ? 'E'
          : heading < 158
            ? 'SE'
            : heading < 203
              ? 'S'
              : heading < 248
                ? 'SW'
                : heading < 293
                  ? 'W'
                  : 'NW';

  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-between bg-[#09090B] text-white px-5 pt-4 pb-7">
      <div className="w-full flex items-center justify-between">
        <MiniAppBackButton onClose={onClose} light />
        <span className="text-xs font-semibold opacity-70">Compass</span>
      </div>

      <div className="relative h-[224px] w-[224px] flex items-center justify-center">
        <div
          className="absolute inset-0 rounded-full border-2 border-white/25 transition-transform duration-150"
          style={{ transform: `rotate(${-heading}deg)` }}
        >
          <span className="absolute top-2.5 left-1/2 -translate-x-1/2 text-xs font-bold text-[#FF453A]">N</span>
          <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 text-xs font-semibold opacity-80">S</span>
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold opacity-80">E</span>
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold opacity-80">W</span>
        </div>
        <div className="absolute top-[-4px] left-1/2 -translate-x-1/2 h-4 w-0.5 bg-[#FF453A] rounded-full" />
        <div className="text-center">
          <p className="text-[44px] leading-none font-light tabular-nums">
            {heading}°
          </p>
          <p className="text-sm font-semibold text-[#FF453A] mt-1">{cardinal}</p>
        </div>
      </div>

      <div className="w-full space-y-2">
        <input
          type="range"
          min={0}
          max={359}
          value={heading}
          onChange={(e) => setHeading(Number(e.target.value))}
          aria-label="Rotate compass heading"
          className="liquid-range w-full"
        />
        <p className="text-center text-[11px] font-mono opacity-60 tabular-nums">
          37.7749° N · 122.4194° W · Drag slider to rotate
        </p>
      </div>
    </div>
  );
}

/* ---------------- Files Browser Mini-App ---------------- */

const LUMEN_MODULES = [
  { name: ':core', meta: 'Capabilities & LumenPreferences' },
  { name: ':theme', meta: 'Light / Dark / Botanical palettes' },
  { name: ':designsystem', meta: 'Liquid Glass tokens & surfaces' },
  { name: ':feature:launcher', meta: 'CATEGORY_HOME grid, dock & search' },
  { name: ':feature:widgets', meta: 'Smart Stack & AppWidgetHost' },
  { name: ':systemintegration', meta: 'LiquidMotion, Gestures & Health' },
];

function FilesMiniApp({ config, onClose }: { config: GlassConfig; onClose: () => void }) {
  const isDark = config.mode === 'dark';

  return (
    <div
      className={`absolute inset-0 z-30 flex flex-col pt-4 pb-5 px-4 ${
        isDark ? 'bg-[#09090B] text-white' : 'bg-[#F2F2F7] text-slate-900'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <MiniAppBackButton onClose={onClose} light={isDark} />
        <span className="text-xs font-semibold">/android</span>
        <div className="w-12" />
      </div>

      <div
        className={`rounded-2xl divide-y overflow-y-auto ${
          isDark ? 'bg-[#1C1C1E] divide-white/10' : 'bg-white divide-slate-100 shadow-sm'
        }`}
      >
        {LUMEN_MODULES.map((mod) => (
          <div key={mod.name} className="px-4 py-3 flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center shrink-0">
              <Folder className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-mono font-semibold truncate">{mod.name}</p>
              <p className="text-[11px] opacity-60 truncate">{mod.meta}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
