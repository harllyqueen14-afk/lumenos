import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BatteryMedium,
  Calculator,
  Calendar,
  Camera,
  Clock,
  Compass,
  Folder,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Mail,
  MapPin,
  MessageSquare,
  Moon,
  Music,
  NotebookPen,
  Phone,
  Pin,
  Search,
  Settings,
  Sun,
  Wifi,
  X,
  ArrowUpRight,
  CloudSun,
} from 'lucide-react';
import { GlassConfig, WALLPAPER_PRESETS, WallpaperId } from '../data/liquidData';
import { LiquidGlassSurface } from './GlassPrimitives';
import {
  ControlCenterShade,
  NotificationCenterShade,
  PreviewNotification,
  SAMPLE_NOTIFICATIONS,
} from './SystemOverlays';
import {
  DynamicIslandPill,
  IslandMode,
  RecentAppCard,
  RecentAppsOverlay,
} from './DynamicIslandAndRecents';
import {
  AmbientLockOverlay,
  LiquidSettingsOverlay,
} from './LockAndSettingsOverlays';
import { IosAppIcon } from './IosAppIcon';
import {
  ExpandedFolderOverlay,
  FolderAppItem,
  GlassFolderTile,
  SmartStackCard,
  SmartWidgetId,
  WidgetGalleryOverlay,
} from './WidgetsAndFolders';
import {
  clearSetupCompletion,
  isSetupCompleted,
  loadSavedSetupProfile,
  SetupProfile,
  SetupWizardOverlay,
} from './SetupWizardOverlay';
import { BootPhase, BootWelcomeOverlay } from './BootWelcomeOverlay';
import { isBuiltInMiniApp, MiniAppHost } from './MiniApps';

type AppCategory = 'All' | 'Communication' | 'Media' | 'Productivity' | 'Utilities';

interface LauncherApp {
  id: string;
  label: string;
  packageName: string;
  category: Exclude<AppCategory, 'All'>;
  gradient: string;
  icon: React.ComponentType<{ className?: string }>;
  defaultDock?: boolean;
  page: 0 | 1;
}

const LAUNCHER_APPS: LauncherApp[] = [
  { id: 'phone', label: 'Phone', packageName: 'com.android.dialer', category: 'Communication', gradient: 'from-emerald-400 to-teal-600', icon: Phone, defaultDock: true, page: 0 },
  { id: 'messages', label: 'Messages', packageName: 'com.android.messaging', category: 'Communication', gradient: 'from-sky-400 to-blue-600', icon: MessageSquare, defaultDock: true, page: 0 },
  { id: 'browser', label: 'Browser', packageName: 'com.android.chrome', category: 'Productivity', gradient: 'from-cyan-400 to-indigo-500', icon: Globe, defaultDock: true, page: 0 },
  { id: 'camera', label: 'Camera', packageName: 'com.android.camera', category: 'Media', gradient: 'from-slate-500 to-slate-800', icon: Camera, defaultDock: true, page: 0 },

  { id: 'photos', label: 'Photos', packageName: 'com.android.gallery', category: 'Media', gradient: 'from-rose-400 via-orange-400 to-amber-400', icon: ImageIcon, page: 0 },
  { id: 'music', label: 'Music', packageName: 'com.liquidos.music', category: 'Media', gradient: 'from-pink-500 to-rose-600', icon: Music, page: 0 },
  { id: 'mail', label: 'Mail', packageName: 'com.android.email', category: 'Communication', gradient: 'from-blue-400 to-blue-700', icon: Mail, page: 0 },
  { id: 'calendar', label: 'Calendar', packageName: 'com.android.calendar', category: 'Productivity', gradient: 'from-red-400 to-rose-600', icon: Calendar, page: 0 },

  { id: 'notes', label: 'Notes', packageName: 'com.liquidos.notes', category: 'Productivity', gradient: 'from-amber-300 to-amber-500', icon: NotebookPen, page: 0 },
  { id: 'maps', label: 'Maps', packageName: 'com.android.maps', category: 'Utilities', gradient: 'from-teal-400 to-emerald-600', icon: MapPin, page: 0 },
  { id: 'clock', label: 'Clock', packageName: 'com.android.deskclock', category: 'Utilities', gradient: 'from-slate-700 to-slate-950', icon: Clock, page: 0 },
  { id: 'settings', label: 'Settings', packageName: 'com.android.settings', category: 'Utilities', gradient: 'from-slate-400 to-slate-600', icon: Settings, page: 0 },

  { id: 'calculator', label: 'Calculator', packageName: 'com.android.calculator2', category: 'Utilities', gradient: 'from-zinc-600 to-orange-500', icon: Calculator, page: 1 },
  { id: 'compass', label: 'Compass', packageName: 'com.liquidos.compass', category: 'Utilities', gradient: 'from-indigo-400 to-slate-700', icon: Compass, page: 1 },
  { id: 'files', label: 'Files', packageName: 'com.android.documentsui', category: 'Productivity', gradient: 'from-sky-500 to-cyan-600', icon: Folder, page: 1 },
  { id: 'weather', label: 'Weather', packageName: 'com.liquidos.weather', category: 'Utilities', gradient: 'from-sky-300 to-blue-500', icon: CloudSun, page: 1 },
];

interface LauncherPreviewProps {
  config: GlassConfig;
  onChangeConfig: (next: GlassConfig) => void;
}

export function LauncherPreview({ config, onChangeConfig }: LauncherPreviewProps) {
  const dragStartRef = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const [imageError, setImageError] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<AppCategory>('All');
  const [activePage, setActivePage] = useState<0 | 1>(0);
  const [dockIds, setDockIds] = useState<string[]>(() =>
    LAUNCHER_APPS.filter((a) => a.defaultDock).map((a) => a.id)
  );
  const [launchedApp, setLaunchedApp] = useState<LauncherApp | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [isDefaultHome, setIsDefaultHome] = useState(false);
  const [bootPhase, setBootPhase] = useState<BootPhase>('boot');
  const [setupProfile, setSetupProfile] = useState<SetupProfile>(() => loadSavedSetupProfile());
  const [activeShade, setActiveShade] = useState<
    'none' | 'notifications' | 'controlcenter' | 'recents' | 'settings' | 'lock' | 'widgets' | 'folder' | 'setup'
  >('none');
  const [enabledWidgets, setEnabledWidgets] = useState<SmartWidgetId[]>(() => {
    try {
      const saved = window.localStorage.getItem('lumenos_widgets_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage access issues
    }
    return ['weather', 'batteries', 'calendar', 'focus'];
  });
  const [activeWidgetIdx, setActiveWidgetIdx] = useState(0);
  const [folderTitle, setFolderTitle] = useState(() => {
    try {
      return window.localStorage.getItem('lumenos_folder_title_v1') || 'Utilities';
    } catch {
      return 'Utilities';
    }
  });
  const folderAppIds = useMemo(() => ['calculator', 'compass', 'files', 'weather'], []);
  const [notifAccessGranted, setNotifAccessGranted] = useState(false);
  const [usageAccessGranted, setUsageAccessGranted] = useState(false);
  const [notifications, setNotifications] = useState<PreviewNotification[]>(SAMPLE_NOTIFICATIONS);
  const [brightness, setBrightness] = useState(0.92);
  const [volume, setVolume] = useState(0.62);
  const [islandMode, setIslandMode] = useState<IslandMode>('media');
  const [islandExpanded, setIslandExpanded] = useState(false);
  const [islandPlaying, setIslandPlaying] = useState(true);
  const [trackIndex, setTrackIndex] = useState(0);
  const [timerSeconds, setTimerSeconds] = useState(180);
  const [timerRunning, setTimerRunning] = useState(true);
  const [recentIds, setRecentIds] = useState<string[]>(['messages', 'music', 'notes', 'calendar']);
  const [motionPreset, setMotionPreset] = useState<'crisp' | 'fluid' | 'gentle'>(() => {
    try {
      const saved = window.localStorage.getItem('lumenos_motion_v1');
      if (saved === 'crisp' || saved === 'fluid' || saved === 'gentle') return saved;
    } catch {
      // Ignore storage access issues
    }
    return 'fluid';
  });
  const [reducedMotion, setReducedMotion] = useState(() => {
    try {
      return window.localStorage.getItem('lumenos_reduced_motion_v1') === 'true';
    } catch {
      return false;
    }
  });
  const [clockLabel, setClockLabel] = useState('09:41');
  const [dateLabel, setDateLabel] = useState('Wed, Dec 30');

  useEffect(() => {
    try {
      window.localStorage.setItem('lumenos_widgets_v1', JSON.stringify(enabledWidgets));
      window.localStorage.setItem('lumenos_folder_title_v1', folderTitle);
      window.localStorage.setItem('lumenos_motion_v1', motionPreset);
      window.localStorage.setItem('lumenos_reduced_motion_v1', String(reducedMotion));
    } catch {
      // Ignore storage access issues
    }
  }, [enabledWidgets, folderTitle, motionPreset, reducedMotion]);

  const motionSpec = useMemo(() => {
    if (reducedMotion) {
      return { duration: '10ms', ease: 'linear' };
    }
    if (motionPreset === 'crisp') {
      return { duration: '240ms', ease: 'cubic-bezier(0.22, 1, 0.36, 1)' };
    }
    if (motionPreset === 'gentle') {
      return { duration: '500ms', ease: 'cubic-bezier(0.22, 1, 0.36, 1)' };
    }
    // HarmonyOS-inspired silky fluid spring tail
    return { duration: '380ms', ease: 'cubic-bezier(0.32, 0.72, 0, 1)' };
  }, [motionPreset, reducedMotion]);

  const preset =
    WALLPAPER_PRESETS.find((w) => w.id === config.wallpaperId) ?? WALLPAPER_PRESETS[0];
  const isDark = config.mode === 'dark';

  useEffect(() => {
    setImageError(false);
  }, [preset.imageUrl]);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockLabel(
        `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      );
      setDateLabel(
        now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
      );
    };
    updateClock();
    const timer = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (islandMode !== 'timer' || !timerRunning || timerSeconds <= 0) return;
    const t = window.setInterval(() => {
      setTimerSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [islandMode, timerRunning, timerSeconds]);

  const ISLAND_TRACKS = [
    { title: 'Glacier Drift', artist: 'Kaito Sato' },
    { title: 'Silver Rain', artist: 'Noa Mercer' },
    { title: 'Glass Horizon', artist: 'Sora Hale' },
  ];

  const recentApps: RecentAppCard[] = recentIds
    .map((id) => LAUNCHER_APPS.find((a) => a.id === id))
    .filter(Boolean)
    .map((a) => ({
      id: a!.id,
      label: a!.label,
      subtitle: `${a!.category} · Active snapshot`,
      gradient: a!.gradient,
      icon: a!.icon,
    }));

  const dockApps = useMemo(
    () => dockIds.map((id) => LAUNCHER_APPS.find((a) => a.id === id)).filter(Boolean) as LauncherApp[],
    [dockIds]
  );

  const page0Apps = useMemo(
    () => LAUNCHER_APPS.filter((a) => !dockIds.includes(a.id) && a.page === 0),
    [dockIds]
  );

  const page1Apps = useMemo(
    () => LAUNCHER_APPS.filter((a) => !dockIds.includes(a.id) && a.page === 1),
    [dockIds]
  );

  const hasForegroundOverlay =
    drawerOpen || launchedApp !== null || (activeShade !== 'none' && activeShade !== 'lock');

  const folderApps: FolderAppItem[] = useMemo(
    () =>
      folderAppIds
        .map((id) => LAUNCHER_APPS.find((a) => a.id === id))
        .filter(Boolean)
        .map((a) => ({ id: a!.id, label: a!.label })),
    [folderAppIds]
  );

  const handleToggleWidget = (id: SmartWidgetId) => {
    setEnabledWidgets((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 1) return prev;
        const next = prev.filter((item) => item !== id);
        setActiveWidgetIdx((idx) => idx % next.length);
        return next;
      }
      return [...prev, id];
    });
  };

  const filteredDrawerApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LAUNCHER_APPS.filter((app) => {
      const matchesQ =
        !q || app.label.toLowerCase().includes(q) || app.packageName.toLowerCase().includes(q);
      const matchesCat = category === 'All' || app.category === category;
      return matchesQ && matchesCat;
    });
  }, [searchQuery, category]);

  const handleToggleDockPin = (appId: string) => {
    setDockIds((prev) => {
      if (prev.includes(appId)) {
        return prev.length > 1 ? prev.filter((id) => id !== appId) : prev;
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), appId];
      }
      return [...prev, appId];
    });
  };

  const handleLaunch = (app: LauncherApp) => {
    if (editMode) {
      handleToggleDockPin(app.id);
      return;
    }
    setDrawerOpen(false);
    if (app.id === 'settings') {
      setActiveShade('settings');
      return;
    }
    setLaunchedApp(app);
  };

  const handleSelectWallpaper = (id: WallpaperId) => {
    const target = WALLPAPER_PRESETS.find((w) => w.id === id);
    if (!target) return;
    onChangeConfig({ ...config, wallpaperId: id, mode: target.recommendedMode });
  };

  const primaryText = isDark ? 'text-slate-100' : 'text-slate-900';
  const secondaryText = isDark ? 'text-slate-300' : 'text-slate-700';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-600';

  return (
    <section className="mx-auto max-w-[1240px] px-5 sm:px-8 py-8 lg:py-10">
      <div className="mb-8 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-[0.02em] text-slate-500 dark:text-slate-400">
            v1.0.0 · Milestones 1–12 Complete · Full Non-Root LUMENOS Experience
          </p>
          <h1
            className="mt-2 text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-slate-900 dark:text-slate-100"
            style={{ textWrap: 'balance' }}
          >
            LUMENOS Home Screen &amp; Launcher
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
            Interactive preview of the translucent app grid, HarmonyOS-inspired smart clock card, floating Liquid Glass dock, and instant App Library search backed by real Android PackageManager discovery.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveShade(activeShade === 'notifications' ? 'none' : 'notifications')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeShade === 'notifications'
                ? 'border-sky-600 bg-sky-600 text-white'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            Notifications ({notifications.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveShade(activeShade === 'controlcenter' ? 'none' : 'controlcenter')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeShade === 'controlcenter'
                ? 'border-sky-600 bg-sky-600 text-white'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            Control Center
          </button>
          <button
            type="button"
            onClick={() => setActiveShade(activeShade === 'recents' ? 'none' : 'recents')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeShade === 'recents'
                ? 'border-sky-600 bg-sky-600 text-white'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            Recent Apps
          </button>
          <button
            type="button"
            onClick={() => setActiveShade(activeShade === 'lock' ? 'none' : 'lock')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeShade === 'lock'
                ? 'border-sky-600 bg-sky-600 text-white'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            Lock Screen
          </button>
          <button
            type="button"
            onClick={() => setActiveShade(activeShade === 'widgets' ? 'none' : 'widgets')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeShade === 'widgets'
                ? 'border-sky-600 bg-sky-600 text-white'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            Widgets ({enabledWidgets.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveShade(activeShade === 'settings' ? 'none' : 'settings')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeShade === 'settings'
                ? 'border-sky-600 bg-sky-600 text-white'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            Settings
          </button>
          <button
            type="button"
            onClick={() => setActiveShade(activeShade === 'setup' ? 'none' : 'setup')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeShade === 'setup'
                ? 'border-sky-600 bg-sky-600 text-white'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            Setup Wizard
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveShade('none');
              setLaunchedApp(null);
              setDrawerOpen(false);
              setBootPhase('boot');
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap harmony-press"
          >
            Replay Boot
          </button>
          <button
            type="button"
            onClick={() => {
              clearSetupCompletion();
              setActiveShade('none');
              setLaunchedApp(null);
              setDrawerOpen(false);
              setBootPhase('boot');
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap harmony-press"
          >
            Reset First Boot
          </button>
          <button
            type="button"
            onClick={() => setEditMode((v) => !v)}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              editMode
                ? 'border-sky-600 bg-sky-600 text-white'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Pin className="h-3.5 w-3.5" />
            {editMode ? 'Done Pinning' : 'Edit Dock Pins'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Interactive Phone Stage */}
        <div className="lg:col-span-7 xl:col-span-8 flex justify-center">
          <div
            className="relative w-full overflow-hidden rounded-[36px] border border-slate-200/80 dark:border-slate-800 shadow-[0_28px_70px_-28px_rgba(15,23,42,0.28)] dark:shadow-[0_28px_70px_-28px_rgba(0,0,0,0.7)] min-h-[760px] flex items-center justify-center p-4 sm:p-8"
            style={{ background: preset.fallbackGradient }}
          >
            {/* Wallpaper with smooth HarmonyOS parallax & depth breathing */}
            {!imageError && (
              <img
                src={preset.imageUrl}
                alt={`${preset.name} wallpaper`}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="absolute inset-0 h-full w-full object-cover harmony-wallpaper-parallax"
                style={{
                  transform: `translate3d(${activePage === 0 ? '1.5%' : '-1.5%'}, 0, 0) scale(${
                    hasForegroundOverlay ? 1.1 : 1.05
                  })`,
                }}
              />
            )}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: isDark
                  ? 'linear-gradient(180deg, rgba(6,10,18,0.28) 0%, rgba(6,10,18,0.42) 100%)'
                  : 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(226,236,248,0.16) 100%)',
              }}
            />

            {/* Device Frame (supports live edge-pull & page-swipe gestures) */}
            <div
              onPointerDown={(e) => {
                if (activeShade !== 'none' || drawerOpen || launchedApp) {
                  dragStartRef.current = null;
                  return;
                }
                const rect = e.currentTarget.getBoundingClientRect();
                dragStartRef.current = {
                  x: e.clientX - rect.left,
                  y: e.clientY - rect.top,
                  w: rect.width || 1,
                  h: rect.height || 1,
                };
              }}
              onPointerUp={(e) => {
                const start = dragStartRef.current;
                dragStartRef.current = null;
                if (!start || activeShade !== 'none' || drawerOpen || launchedApp) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const dx = e.clientX - rect.left - start.x;
                const dy = e.clientY - rect.top - start.y;
                if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 56) {
                  if (dy > 0 && start.y / start.h < 0.35) {
                    setActiveShade(start.x / start.w < 0.5 ? 'notifications' : 'controlcenter');
                  } else if (dy < 0 && start.y / start.h > 0.65) {
                    setDrawerOpen(true);
                  }
                } else if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 56) {
                  setActivePage(dx < 0 ? 1 : 0);
                }
              }}
              onPointerCancel={() => {
                dragStartRef.current = null;
              }}
              className="relative z-10 w-full max-w-[392px] h-[696px] rounded-[42px] overflow-hidden border-[1.5px] shadow-[0_32px_80px_-20px_rgba(15,23,42,0.35)] flex flex-col touch-pan-y"
              style={
                {
                  borderColor: isDark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.78)',
                  background: isDark ? 'rgba(9,13,22,0.24)' : 'rgba(255,255,255,0.08)',
                  filter: `brightness(${brightness})`,
                  '--liquid-motion-duration': motionSpec.duration,
                  '--liquid-motion-ease': motionSpec.ease,
                } as React.CSSProperties
              }
            >
              {/* Status Bar + Interactive Dynamic Island Capsule (hidden during boot & welcome) */}
              <div
                className={`pt-2.5 pb-1 shrink-0 transition-opacity duration-300 ${
                  bootPhase !== 'done' ? 'opacity-0 pointer-events-none' : 'opacity-100'
                }`}
              >
                <div className={`flex items-center justify-between px-5 text-xs font-semibold ${primaryText}`}>
                  <button
                    type="button"
                    onClick={() => setActiveShade('notifications')}
                    aria-label="Open Notification Center"
                    className="tabular-nums cursor-pointer hover:opacity-75 transition-opacity"
                  >
                    {clockLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveShade('controlcenter')}
                    aria-label="Open Control Center"
                    className="flex items-center gap-2 opacity-90 cursor-pointer hover:opacity-100 transition-opacity"
                  >
                    <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                    <BatteryMedium className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <DynamicIslandPill
                  config={config}
                  mode={islandMode}
                  expanded={islandExpanded}
                  onToggleExpand={() => setIslandExpanded((v) => !v)}
                  isPlaying={islandPlaying}
                  onTogglePlay={() => setIslandPlaying((v) => !v)}
                  trackTitle={ISLAND_TRACKS[trackIndex].title}
                  trackArtist={ISLAND_TRACKS[trackIndex].artist}
                  onNextTrack={() => setTrackIndex((i) => (i + 1) % ISLAND_TRACKS.length)}
                  timerSeconds={timerSeconds}
                  timerRunning={timerRunning}
                  onToggleTimer={() => setTimerRunning((v) => !v)}
                />
              </div>

              {/* Sequential Boot Screen (LUMINOUS Logo) -> 7-Language Liquid Glass Welcome -> First-Boot Setup */}
              <BootWelcomeOverlay
                phase={bootPhase}
                onPhaseChange={setBootPhase}
                onFinish={() => {
                  setBootPhase('done');
                  if (!isSetupCompleted()) {
                    setActiveShade('setup');
                  }
                }}
              />

              {/* Home Screen Content with parallel HarmonyOS depth recession */}
              <div
                aria-hidden={activeShade === 'lock' || hasForegroundOverlay}
                className={`flex-1 flex flex-col px-4 pt-2 pb-4 min-h-0 harmony-home-depth ${
                  activeShade === 'lock'
                    ? 'opacity-0 pointer-events-none scale-[1.04]'
                    : hasForegroundOverlay
                      ? 'opacity-35 scale-[0.92] pointer-events-none blur-[6px]'
                      : 'opacity-100 scale-100'
                }`}
              >
                {/* Ambient Clock + Smart Summary Card */}
                <LiquidGlassSurface
                  config={config}
                  tier="thin"
                  radiusOverride={28}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 shrink-0"
                >
                  <div>
                    <div className={`text-[38px] leading-none font-semibold tracking-[-0.04em] tabular-nums ${primaryText}`}>
                      {clockLabel}
                    </div>
                    <p className={`mt-1.5 text-xs font-medium ${mutedText}`}>
                      {dateLabel} · {preset.shortLabel}
                    </p>
                  </div>
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => setIsDefaultHome((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer whitespace-nowrap harmony-press ${
                        isDefaultHome
                          ? isDark
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-emerald-600/15 text-emerald-800'
                          : isDark
                            ? 'bg-white/10 text-slate-200 hover:bg-white/15'
                            : 'bg-white/60 text-slate-800 hover:bg-white/80'
                      }`}
                    >
                      {isDefaultHome ? 'Default Home' : 'Set Home'}
                    </button>
                    <p className={`mt-1 text-[11px] tabular-nums ${mutedText}`}>
                      {LAUNCHER_APPS.length} apps
                    </p>
                  </div>
                </LiquidGlassSurface>

                {/* Interactive Smart Stack Widget (tap to cycle) */}
                <div className="mt-3 shrink-0">
                  <SmartStackCard
                    config={config}
                    enabledWidgets={enabledWidgets}
                    activeIndex={activeWidgetIdx}
                    onSelectIndex={setActiveWidgetIdx}
                    onOpenGallery={() => setActiveShade('widgets')}
                  />
                </div>

                {/* Smooth Sliding 2-Page App Icon Grid (iOS-inspired squircle icons + Glass Folder) */}
                <div className="mt-3.5 flex-1 overflow-hidden">
                  <div
                    className="flex w-[200%] h-full harmony-smooth-track"
                    style={{
                      transform: `translate3d(${activePage === 0 ? '0%' : '-50%'}, 0, 0)`,
                    }}
                  >
                    {([page0Apps, page1Apps] as const).map((appsOnPage, pIdx) => (
                      <div
                        key={pIdx}
                        className="w-1/2 grid grid-cols-4 gap-x-2.5 gap-y-3.5 content-start shrink-0 px-0.5"
                      >
                        {appsOnPage.map((app) => (
                          <button
                            key={app.id}
                            type="button"
                            onClick={() => handleLaunch(app)}
                            className="group flex flex-col items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 rounded-2xl"
                          >
                            <div className="relative harmony-icon-press">
                              <IosAppIcon id={app.id} size={56} />
                              {editMode && (
                                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-sky-600 text-white text-[10px] font-bold flex items-center justify-center shadow harmony-folder-enter">
                                  +
                                </span>
                              )}
                            </div>
                            <span
                              className={`text-[11px] font-medium leading-tight max-w-[70px] truncate ${primaryText}`}
                              style={{
                                textShadow: isDark
                                  ? '0 1px 6px rgba(0,0,0,0.45)'
                                  : '0 1px 6px rgba(255,255,255,0.65)',
                              }}
                            >
                              {app.label}
                            </span>
                          </button>
                        ))}
                        {pIdx === 0 && (
                          <GlassFolderTile
                            config={config}
                            title={folderTitle}
                            appIds={folderAppIds}
                            onClick={() => setActiveShade('folder')}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Page Dots + Glass Search Trigger */}
                <div className="flex flex-col items-center gap-2.5 mb-2.5 shrink-0">
                  <div className="flex items-center gap-1.5">
                    {([0, 1] as const).map((page) => (
                      <button
                        key={page}
                        type="button"
                        aria-label={`Home page ${page + 1}`}
                        onClick={() => setActivePage(page)}
                        className={`h-1.5 rounded-full transition-all duration-350 ease-[cubic-bezier(0.32,0.72,0,1)] cursor-pointer ${
                          activePage === page
                            ? isDark
                              ? 'w-5 bg-white'
                              : 'w-5 bg-slate-900'
                            : isDark
                              ? 'w-1.5 bg-white/35'
                              : 'w-1.5 bg-slate-900/30'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setDrawerOpen(true);
                    }}
                    className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 rounded-full"
                  >
                    <LiquidGlassSurface
                      config={config}
                      tier="thin"
                      radiusOverride={999}
                      className="px-4 py-1.5 flex items-center gap-2 harmony-press"
                    >
                      <Search className={`h-3.5 w-3.5 ${secondaryText}`} aria-hidden="true" />
                      <span className={`text-xs font-medium ${secondaryText}`}>Search</span>
                    </LiquidGlassSurface>
                  </button>
                </div>

                {/* Floating Liquid Glass Dock */}
                <LiquidGlassSurface
                  config={config}
                  tier="thick"
                  radiusOverride={30}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0"
                >
                  {dockApps.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      aria-label={editMode ? `Unpin ${app.label}` : `Open ${app.label}`}
                      onClick={() => handleLaunch(app)}
                      className="relative group flex items-center justify-center cursor-pointer harmony-icon-press"
                    >
                      <IosAppIcon id={app.id} size={52} />
                      {editMode && (
                        <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow">
                          -
                        </span>
                      )}
                    </button>
                  ))}

                  <button
                    type="button"
                    aria-label="Open App Library"
                    onClick={() => setDrawerOpen(true)}
                    className="cursor-pointer harmony-icon-press"
                  >
                    <div
                      className="h-[52px] w-[52px] rounded-[13px] flex items-center justify-center border transition-colors duration-300"
                      style={{
                        background: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.65)',
                        borderColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.9)',
                      }}
                    >
                      <LayoutGrid className={`h-5 w-5 ${primaryText}`} aria-hidden="true" />
                    </div>
                  </button>
                </LiquidGlassSurface>
              </div>

              {/* Translucent App Library & Search Overlay */}
              {drawerOpen && (
                <div
                  className="absolute inset-0 z-20 flex flex-col p-4 backdrop-blur-2xl harmony-drawer-enter"
                  style={{
                    background: isDark
                      ? 'rgba(11, 16, 26, 0.82)'
                      : 'rgba(244, 248, 253, 0.84)',
                  }}
                >
                  <div className="flex items-center justify-between pt-2 mb-3">
                    <h2 className={`text-lg font-semibold ${primaryText}`}>App Library</h2>
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      aria-label="Close App Library"
                      className={`h-9 w-9 rounded-full flex items-center justify-center cursor-pointer ${
                        isDark ? 'bg-white/10 text-white' : 'bg-slate-900/10 text-slate-900'
                      }`}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Live Search Field */}
                  <div
                    className={`flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 ${
                      isDark
                        ? 'bg-white/10 border-white/15 text-white'
                        : 'bg-white/75 border-white text-slate-900'
                    }`}
                  >
                    <Search className={`h-4 w-4 shrink-0 ${mutedText}`} />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search installed apps…"
                      className="w-full bg-transparent text-sm outline-none placeholder:opacity-60"
                      autoFocus
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className="cursor-pointer opacity-70 hover:opacity-100"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {/* Category Filter Bar */}
                  <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
                    {(['All', 'Communication', 'Media', 'Productivity', 'Utilities'] as const).map(
                      (cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategory(cat)}
                          className={`rounded-xl px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                            category === cat
                              ? isDark
                                ? 'bg-white/20 text-white'
                                : 'bg-slate-900 text-white'
                              : isDark
                                ? 'bg-white/5 text-slate-300'
                                : 'bg-white/50 text-slate-700'
                          }`}
                        >
                          {cat === 'Communication' ? 'Comms' : cat}
                        </button>
                      )
                    )}
                  </div>

                  {/* Filtered Installed Apps Grid */}
                  <div className="mt-4 flex-1 overflow-y-auto harmony-scroll grid grid-cols-4 gap-x-2 gap-y-4 content-start pr-0.5">
                    {filteredDrawerApps.map((app, idx) => (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => handleLaunch(app)}
                        className="flex flex-col items-center gap-1.5 cursor-pointer harmony-icon-stagger harmony-icon-press"
                        style={{ animationDelay: `${Math.min(idx * 22, 180)}ms` }}
                      >
                        <IosAppIcon id={app.id} size={52} />
                        <span className={`text-[11px] font-medium truncate max-w-[70px] ${primaryText}`}>
                          {app.label}
                        </span>
                      </button>
                    ))}
                    {filteredDrawerApps.length === 0 && (
                      <p className={`col-span-4 text-center text-xs py-10 ${mutedText}`}>
                        No apps match “{searchQuery}”.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* System Overlays (animated with contextual HarmonyOS spring physics) */}
              {activeShade !== 'none' && (
                <div
                  key={activeShade}
                  className={`absolute inset-0 z-25 ${
                    activeShade === 'notifications' || activeShade === 'controlcenter'
                      ? 'harmony-shade-top'
                      : activeShade === 'folder'
                        ? 'harmony-folder-enter'
                        : activeShade === 'recents'
                          ? 'harmony-drawer-enter'
                          : 'liquid-overlay-enter'
                  }`}
                >
                  {activeShade === 'notifications' && (
                    <NotificationCenterShade
                      config={config}
                      accessGranted={notifAccessGranted}
                      notifications={notifications}
                      onGrantAccess={() => setNotifAccessGranted(true)}
                      onDismiss={(id) =>
                        setNotifications((prev) => prev.filter((item) => item.id !== id))
                      }
                      onClearAll={() => setNotifications([])}
                      onClose={() => setActiveShade('none')}
                    />
                  )}

                  {activeShade === 'controlcenter' && (
                    <ControlCenterShade
                      config={config}
                      brightness={brightness}
                      volume={volume}
                      onChangeBrightness={setBrightness}
                      onChangeVolume={setVolume}
                      onToggleDarkMode={() =>
                        onChangeConfig({ ...config, mode: isDark ? 'light' : 'dark' })
                      }
                      onOpenApp={(id) => {
                        const target = LAUNCHER_APPS.find((a) => a.id === id);
                        setActiveShade('none');
                        if (target) setLaunchedApp(target);
                      }}
                      onClose={() => setActiveShade('none')}
                    />
                  )}

                  {activeShade === 'recents' && (
                    <RecentAppsOverlay
                      config={config}
                      apps={recentApps}
                      onOpenApp={(id) => {
                        const target = LAUNCHER_APPS.find((a) => a.id === id);
                        setActiveShade('none');
                        if (target) setLaunchedApp(target);
                      }}
                      onDismissApp={(id) =>
                        setRecentIds((prev) => prev.filter((item) => item !== id))
                      }
                      onClearAll={() => setRecentIds([])}
                      onClose={() => setActiveShade('none')}
                    />
                  )}

                  {activeShade === 'settings' && (
                    <LiquidSettingsOverlay
                      config={config}
                      onChangeConfig={onChangeConfig}
                      isDefaultHome={isDefaultHome}
                      notifAccessGranted={notifAccessGranted}
                      onToggleDefaultHome={() => setIsDefaultHome((v) => !v)}
                      onToggleNotifAccess={() => setNotifAccessGranted((v) => !v)}
                      onClose={() => setActiveShade('none')}
                    />
                  )}

                  {activeShade === 'lock' && (
                    <AmbientLockOverlay
                      config={config}
                      clockLabel={clockLabel}
                      dateLabel={dateLabel}
                      notificationCount={notifications.length}
                      onUnlock={() => setActiveShade('none')}
                    />
                  )}

                  {activeShade === 'folder' && (
                    <ExpandedFolderOverlay
                      config={config}
                      title={folderTitle}
                      apps={folderApps}
                      onRename={setFolderTitle}
                      onLaunchApp={(appId) => {
                        const target = LAUNCHER_APPS.find((a) => a.id === appId);
                        setActiveShade('none');
                        if (target) handleLaunch(target);
                      }}
                      onClose={() => setActiveShade('none')}
                    />
                  )}

                  {activeShade === 'widgets' && (
                    <WidgetGalleryOverlay
                      config={config}
                      enabledWidgets={enabledWidgets}
                      onToggleWidget={handleToggleWidget}
                      onClose={() => setActiveShade('none')}
                    />
                  )}

                  {activeShade === 'setup' && (
                    <SetupWizardOverlay
                      config={config}
                      motionPreset={motionPreset}
                      isDefaultHome={isDefaultHome}
                      notifAccessGranted={notifAccessGranted}
                      usageAccessGranted={usageAccessGranted}
                      initialProfile={setupProfile}
                      onChangeConfig={onChangeConfig}
                      onChangeMotionPreset={setMotionPreset}
                      onToggleDefaultHome={() => setIsDefaultHome((v) => !v)}
                      onToggleNotifAccess={() => setNotifAccessGranted((v) => !v)}
                      onToggleUsageAccess={() => setUsageAccessGranted((v) => !v)}
                      onComplete={(saved) => {
                        if (saved) setSetupProfile(saved);
                        setActiveShade('none');
                      }}
                    />
                  )}
                </div>
              )}

              {/* Built-in Interactive Mini-App or Simulated Android Intent Sheet */}
              {launchedApp && (
                <div key={launchedApp.id} className="absolute inset-0 z-30 harmony-app-enter">
                  {isBuiltInMiniApp(launchedApp.id) ? (
                    <MiniAppHost
                      config={config}
                      appId={launchedApp.id}
                      onClose={() => setLaunchedApp(null)}
                    />
                  ) : (
                    <div
                      className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center backdrop-blur-2xl"
                      style={{
                        background: isDark
                          ? 'rgba(10, 14, 24, 0.88)'
                          : 'rgba(245, 249, 255, 0.9)',
                      }}
                    >
                      <IosAppIcon id={launchedApp.id} size={82} />
                      <h3 className={`mt-5 text-xl font-semibold ${primaryText}`}>
                        {launchedApp.label}
                      </h3>
                      <p className={`mt-1 text-xs font-mono ${mutedText}`}>
                        {launchedApp.packageName}
                      </p>
                      <p className={`mt-3 text-xs leading-relaxed max-w-[240px] ${secondaryText}`}>
                        On Android, tapping this icon invokes Intent(ACTION_MAIN, CATEGORY_LAUNCHER) for this component.
                      </p>
                      <button
                        type="button"
                        onClick={() => setLaunchedApp(null)}
                        className={`mt-6 min-h-[42px] rounded-xl px-5 text-xs font-semibold cursor-pointer harmony-press ${
                          isDark ? 'bg-white text-slate-950' : 'bg-slate-900 text-white'
                        }`}
                      >
                        Return Home
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Launcher Controls & Milestone 2 Summary */}
        <aside className="lg:col-span-5 xl:col-span-4 flex flex-col gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Launcher Appearance
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Switch themes and optical wallpapers directly behind the live Home Screen.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
              <button
                type="button"
                onClick={() => onChangeConfig({ ...config, mode: 'light' })}
                className={`min-h-[38px] rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  !isDark ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                Light
              </button>
              <button
                type="button"
                onClick={() => onChangeConfig({ ...config, mode: 'dark' })}
                className={`min-h-[38px] rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  isDark ? 'bg-slate-950 text-white shadow-sm' : 'text-slate-500'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                Dark
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {WALLPAPER_PRESETS.map((wp) => (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => handleSelectWallpaper(wp.id)}
                  className={`rounded-xl border p-1.5 text-left cursor-pointer transition-colors ${
                    config.wallpaperId === wp.id
                      ? 'border-sky-600 dark:border-sky-400'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="w-full aspect-[4/3] rounded-lg overflow-hidden">
                    <img
                      src={wp.imageUrl}
                      alt={wp.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <span className="mt-1.5 block text-[11px] font-medium text-slate-800 dark:text-slate-200 truncate">
                    {wp.shortLabel}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                <Layers className="h-3.5 w-3.5" />
                Backdrop Blur
              </span>
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {config.blurPx} px
              </span>
            </div>
            <input
              type="range"
              min={8}
              max={40}
              value={config.blurPx}
              onChange={(e) => onChangeConfig({ ...config, blurPx: Number(e.target.value) })}
              aria-label="Launcher backdrop blur"
              className="liquid-range w-full mt-2"
            />
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Dynamic Island Mode
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tap the capsule inside the phone to expand or collapse live controls.
            </p>
            <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
              {([
                { id: 'media', label: 'Media' },
                { id: 'timer', label: 'Timer' },
                { id: 'alert', label: 'Alert' },
                { id: 'idle', label: 'Idle' },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setIslandMode(tab.id);
                    setIslandExpanded(tab.id !== 'idle');
                  }}
                  className={`min-h-[34px] rounded-lg text-[11px] font-medium cursor-pointer transition-colors ${
                    islandMode === tab.id
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Motion &amp; Gestures
              </h3>
              <button
                type="button"
                onClick={() => setReducedMotion((v) => !v)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                  reducedMotion
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {reducedMotion ? 'Reduced: On' : 'Reduced: Off'}
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Preview LiquidMotion spring presets and trigger launcher edge gestures.
            </p>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
              {([
                { id: 'crisp', label: 'Crisp' },
                { id: 'fluid', label: 'Fluid' },
                { id: 'gentle', label: 'Gentle' },
              ] as const).map((presetItem) => (
                <button
                  key={presetItem.id}
                  type="button"
                  onClick={() => setMotionPreset(presetItem.id)}
                  className={`min-h-[34px] rounded-lg text-[11px] font-medium cursor-pointer transition-colors ${
                    motionPreset === presetItem.id
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {presetItem.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setActiveShade('notifications')}
                className="min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Top-Left Pull
              </button>
              <button
                type="button"
                onClick={() => setActiveShade('controlcenter')}
                className="min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Top-Right Pull
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveShade('none');
                  setDrawerOpen(true);
                }}
                className="min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Swipe Up Search
              </button>
              <button
                type="button"
                onClick={() => setActiveShade('recents')}
                className="min-h-[34px] rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Hold for Recents
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Active Modules (v1.0.0 · Milestones 1–12)
            </h3>
            <ul className="space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <li className="flex items-start gap-2">
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 mt-0.5 text-slate-400" />
                <span><strong className="text-slate-900 dark:text-slate-100">All 16 Apps Interactive</strong>: every icon on the Home Grid, Dock, Folder, and App Library now launches a live experience.</span>
              </li>
              <li className="flex items-start gap-2">
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 mt-0.5 text-slate-400" />
                <span><strong className="text-slate-900 dark:text-slate-100">Smart Stack &amp; Widgets</strong> cycles Weather, Batteries, Calendar, and Deep Focus with a Tier A <code className="font-mono">AppWidgetHost</code> bridge.</span>
              </li>
              <li className="flex items-start gap-2">
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 mt-0.5 text-slate-400" />
                <span><strong className="text-slate-900 dark:text-slate-100">Glass App Folders</strong> group utility apps in a translucent 2×2 tile that expands with inline renaming.</span>
              </li>
              <li className="flex items-start gap-2">
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 mt-0.5 text-slate-400" />
                <span><strong className="text-slate-900 dark:text-slate-100">Full Launcher Suite</strong> includes <code className="font-mono">ROLE_HOME</code>, Notifications, Control Center, Dynamic Island, Lock Screen, and iOS Settings.</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}
