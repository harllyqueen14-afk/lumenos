import React, { useMemo, useState } from 'react';
import {
  Bell,
  Bluetooth,
  Calendar,
  Camera,
  ChevronRight,
  CloudSun,
  Flashlight,
  Home,
  Image as ImageIcon,
  Layers,
  LockOpen,
  Moon,
  Search,
  Settings as SettingsIcon,
  Shield,
  SlidersHorizontal,
  Smartphone,
  Sun,
  Wifi,
  X,
} from 'lucide-react';
import { GlassConfig, WALLPAPER_PRESETS } from '../data/liquidData';

interface AmbientLockOverlayProps {
  config: GlassConfig;
  clockLabel: string;
  dateLabel: string;
  notificationCount: number;
  onUnlock: () => void;
}

/**
 * Crystal-transparent iOS-inspired Lock Screen with bold rounded clock,
 * inline translucent Lock Screen widgets (Battery ring, Weather, Next Event),
 * clear notification pill, and floating Torch / Unlock / Camera buttons.
 */
export function AmbientLockOverlay({
  config,
  clockLabel,
  dateLabel,
  notificationCount,
  onUnlock,
}: AmbientLockOverlayProps) {
  const [torchOn, setTorchOn] = useState(false);
  const [cameraHint, setCameraHint] = useState(false);
  const isDark = config.mode === 'dark';

  const clockColor = isDark ? 'text-white' : 'text-slate-950/90';
  const subColor = isDark ? 'text-white/85' : 'text-slate-900/80';
  const clockShadow = isDark
    ? '0 4px 28px rgba(0,0,0,0.42)'
    : '0 2px 24px rgba(255,255,255,0.72)';

  const clearGlassStyle: React.CSSProperties = {
    background: isDark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(255, 255, 255, 0.24)',
    backdropFilter: 'blur(14px) saturate(1.45)',
    WebkitBackdropFilter: 'blur(14px) saturate(1.45)',
    border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.28)' : 'rgba(255, 255, 255, 0.68)'}`,
    boxShadow: isDark
      ? '0 8px 28px -8px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.35)'
      : '0 8px 24px -10px rgba(15, 23, 42, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.88)',
  };

  // Circular battery gauge math (86%)
  const batteryPct = 86;
  const ringR = 16;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - batteryPct / 100);

  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-between px-5 pt-10 pb-5 bg-transparent select-none">
      {/* Upper Third: Authentic iOS Date, Tall Bold Clock & Inline Widgets */}
      <div className="flex flex-col items-center text-center">
        <p
          className={`text-[17px] font-semibold tracking-[-0.01em] ${subColor}`}
          style={{ textShadow: clockShadow }}
        >
          {dateLabel}
        </p>

        <div
          className={`mt-0.5 text-[92px] leading-[0.94] font-bold tracking-[-0.045em] tabular-nums ${clockColor}`}
          style={{ textShadow: clockShadow }}
        >
          {clockLabel}
        </div>

        {/* iOS Lock Screen Complication Widgets Row */}
        <div
          className={`mt-4 flex items-center justify-center gap-4 px-2 ${subColor}`}
          style={{ textShadow: clockShadow }}
        >
          {/* Circular Battery Gauge Widget */}
          <div className="flex items-center gap-1.5" aria-label={`Battery ${batteryPct}%`}>
            <svg width="40" height="40" viewBox="0 0 40 40" className="shrink-0">
              <circle
                cx="20"
                cy="20"
                r={ringR}
                fill="none"
                stroke={isDark ? 'rgba(255,255,255,0.26)' : 'rgba(15,23,42,0.18)'}
                strokeWidth="3.5"
              />
              <circle
                cx="20"
                cy="20"
                r={ringR}
                fill="none"
                stroke={isDark ? '#FFFFFF' : '#0F172A'}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={ringC}
                strokeDashoffset={ringOffset}
                transform="rotate(-90 20 20)"
              />
              <text
                x="20"
                y="24"
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill={isDark ? '#FFFFFF' : '#0F172A'}
                className="tabular-nums"
              >
                {batteryPct}
              </text>
            </svg>
          </div>

          <span
            className={`h-7 w-px ${isDark ? 'bg-white/25' : 'bg-slate-900/20'}`}
            aria-hidden="true"
          />

          {/* Compact Weather Complication Widget */}
          <div className="flex items-center gap-2 text-left">
            <CloudSun className="h-5 w-5 shrink-0" aria-hidden="true" />
            <div className="leading-tight">
              <p className="text-[13px] font-bold tabular-nums">21°</p>
              <p className="text-[10px] font-medium opacity-85 tabular-nums">H:24° L:15°</p>
            </div>
          </div>

          <span
            className={`h-7 w-px ${isDark ? 'bg-white/25' : 'bg-slate-900/20'}`}
            aria-hidden="true"
          />

          {/* Next Calendar Event Complication Widget */}
          <div className="flex items-center gap-2 text-left">
            <Calendar className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            <div className="leading-tight">
              <p className="text-[10px] font-semibold uppercase tracking-[0.02em] opacity-85 tabular-nums">
                10:00 AM
              </p>
              <p className="text-[12px] font-semibold truncate max-w-[74px]">Design Sync</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Floating Clear Glass Controls */}
      <div className="space-y-3.5">
        {notificationCount > 0 && (
          <div
            style={clearGlassStyle}
            className="rounded-[22px] px-4 py-3 text-left flex items-center justify-between gap-3"
          >
            <div>
              <p className={`text-xs font-semibold ${clockColor}`}>
                {notificationCount} Notifications
              </p>
              <p className={`text-[11px] mt-0.5 ${subColor}`}>
                Maya Lin · Design Review · Release Notes
              </p>
            </div>
            <span className={`text-[11px] font-semibold tabular-nums ${subColor}`}>now</span>
          </div>
        )}

        {cameraHint && (
          <p
            className={`text-center text-[11px] font-medium ${clockColor}`}
            style={{ textShadow: clockShadow }}
          >
            Opens Android Camera intent
          </p>
        )}

        <div className="flex items-center justify-between px-1">
          <button
            type="button"
            aria-label="Toggle torch"
            onClick={() => setTorchOn((v) => !v)}
            style={
              torchOn
                ? {
                    background: 'rgba(255, 255, 255, 0.94)',
                    border: '1px solid rgba(255, 255, 255, 1)',
                    boxShadow: '0 8px 24px -6px rgba(255, 255, 255, 0.55)',
                  }
                : clearGlassStyle
            }
            className={`h-[50px] w-[50px] rounded-full flex items-center justify-center cursor-pointer transition-transform active:scale-92 ${
              torchOn ? 'text-slate-900' : clockColor
            }`}
          >
            <Flashlight className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onUnlock}
            style={clearGlassStyle}
            className="rounded-full px-6 py-3 flex items-center gap-2 cursor-pointer transition-transform active:scale-95"
          >
            <LockOpen className={`h-4 w-4 ${clockColor}`} />
            <span className={`text-xs font-semibold ${clockColor}`}>Unlock</span>
          </button>

          <button
            type="button"
            aria-label="Open camera"
            onClick={() => {
              setCameraHint(true);
              window.setTimeout(() => setCameraHint(false), 1800);
            }}
            style={clearGlassStyle}
            className={`h-[50px] w-[50px] rounded-full flex items-center justify-center cursor-pointer transition-transform active:scale-92 ${clockColor}`}
          >
            <Camera className="h-5 w-5" />
          </button>
        </div>

        {/* iOS Home Indicator */}
        <div className="flex justify-center pt-0.5">
          <span
            className={`h-[4px] w-32 rounded-full ${isDark ? 'bg-white/75' : 'bg-slate-900/50'}`}
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
}

interface LiquidSettingsOverlayProps {
  config: GlassConfig;
  onChangeConfig: (next: GlassConfig) => void;
  isDefaultHome: boolean;
  notifAccessGranted: boolean;
  onToggleDefaultHome: () => void;
  onToggleNotifAccess: () => void;
  onClose: () => void;
}

interface IosSettingRow {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  value?: string;
  type: 'nav' | 'toggle' | 'wallpapers';
  checked?: boolean;
  onPress?: () => void;
}

/**
 * Authentic iOS-inspired grouped inset Settings view for LUMENOS.
 */
export function LiquidSettingsOverlay({
  config,
  onChangeConfig,
  isDefaultHome,
  notifAccessGranted,
  onToggleDefaultHome,
  onToggleNotifAccess,
  onClose,
}: LiquidSettingsOverlayProps) {
  const [query, setQuery] = useState('');
  const [focusOn, setFocusOn] = useState(false);
  const [bluetoothOn, setBluetoothOn] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const isDark = config.mode === 'dark';

  const notify = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 1800);
  };

  const groups: { id: string; rows: IosSettingRow[] }[] = useMemo(
    () => [
      {
        id: 'connectivity',
        rows: [
          {
            id: 'wifi',
            label: 'Wi-Fi',
            icon: Wifi,
            iconBg: '#007AFF',
            value: 'Connected',
            type: 'nav',
            onPress: () => notify('Opens Android Internet Panel'),
          },
          {
            id: 'bluetooth',
            label: 'Bluetooth',
            icon: Bluetooth,
            iconBg: '#007AFF',
            value: bluetoothOn ? 'On' : 'Off',
            type: 'toggle',
            checked: bluetoothOn,
            onPress: () => setBluetoothOn((v) => !v),
          },
          {
            id: 'focus',
            label: 'Focus',
            icon: Moon,
            iconBg: '#5856D6',
            value: focusOn ? 'Active' : 'Off',
            type: 'toggle',
            checked: focusOn,
            onPress: () => setFocusOn((v) => !v),
          },
        ],
      },
      {
        id: 'system',
        rows: [
          {
            id: 'notifications',
            label: 'Notifications',
            icon: Bell,
            iconBg: '#FF3B30',
            value: notifAccessGranted ? 'Allowed' : 'Grant',
            type: 'nav',
            onPress: onToggleNotifAccess,
          },
          {
            id: 'control-center',
            label: 'Control Center',
            icon: SlidersHorizontal,
            iconBg: '#8E8E93',
            value: 'Active',
            type: 'nav',
            onPress: () => notify('Control Center uses Tier B Settings Panels'),
          },
          {
            id: 'dynamic-island',
            label: 'Dynamic Island',
            icon: Layers,
            iconBg: '#5E5CE6',
            value: 'Launcher',
            type: 'nav',
            onPress: () => notify('Always active inside LUMENOS'),
          },
          {
            id: 'home-role',
            label: 'Default Home App',
            icon: Home,
            iconBg: '#34C759',
            value: isDefaultHome ? 'LUMENOS' : 'Not Set',
            type: 'nav',
            onPress: onToggleDefaultHome,
          },
        ],
      },
      {
        id: 'appearance',
        rows: [
          {
            id: 'display',
            label: 'Dark Mode',
            icon: isDark ? Moon : Sun,
            iconBg: '#007AFF',
            type: 'toggle',
            checked: isDark,
            onPress: () => onChangeConfig({ ...config, mode: isDark ? 'light' : 'dark' }),
          },
          {
            id: 'wallpaper',
            label: 'Wallpaper',
            icon: ImageIcon,
            iconBg: '#32ADE6',
            value: WALLPAPER_PRESETS.find((w) => w.id === config.wallpaperId)?.shortLabel,
            type: 'wallpapers',
          },
          {
            id: 'privacy',
            label: 'Privacy & Permissions',
            icon: Shield,
            iconBg: '#FF9500',
            value: 'Tier A / B',
            type: 'nav',
            onPress: () => notify('Standard non-root Android permissions'),
          },
          {
            id: 'general',
            label: 'General',
            icon: SettingsIcon,
            iconBg: '#8E8E93',
            value: 'LUMENOS 1.0',
            type: 'nav',
            onPress: () => notify('Opens Android System Settings'),
          },
        ],
      },
    ],
    [bluetoothOn, config, focusOn, isDark, isDefaultHome, notifAccessGranted, onChangeConfig, onToggleDefaultHome, onToggleNotifAccess]
  );

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => ({
        ...g,
        rows: g.rows.filter(
          (r) => r.label.toLowerCase().includes(q) || (r.value?.toLowerCase().includes(q) ?? false)
        ),
      }))
      .filter((g) => g.rows.length > 0);
  }, [groups, query]);

  const bg = isDark ? '#000000' : '#F2F2F7';
  const cardBg = isDark ? '#1C1C1E' : '#FFFFFF';
  const divider = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(60,60,67,0.14)';
  const textPrimary = isDark ? '#FFFFFF' : '#000000';
  const textSecondary = isDark ? '#8E8E93' : '#6E6E73';
  const searchBg = isDark ? 'rgba(118,118,128,0.24)' : 'rgba(118,118,128,0.12)';

  return (
    <div
      className="absolute inset-0 z-25 flex flex-col"
      style={{ backgroundColor: bg }}
    >
      <div className="px-4 pt-3 pb-2 shrink-0">
        <div className="flex items-center justify-between">
          <h2
            className="text-[28px] font-bold tracking-[-0.02em]"
            style={{ color: textPrimary }}
          >
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            style={{ backgroundColor: searchBg, color: textPrimary }}
            className="h-8 w-8 rounded-full flex items-center justify-center cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className="mt-2.5 flex items-center gap-2 rounded-[10px] px-3 py-1.5"
          style={{ backgroundColor: searchBg }}
        >
          <Search className="h-3.5 w-3.5 shrink-0" style={{ color: textSecondary }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            style={{ color: textPrimary }}
            className="w-full bg-transparent text-[14px] outline-none placeholder:text-[#8E8E93]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="cursor-pointer"
              style={{ color: textSecondary }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-6 pt-2 space-y-5">
        {!query && (
          <div
            style={{ backgroundColor: cardBg }}
            className="rounded-[14px] px-4 py-3 flex items-center gap-3.5"
          >
            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 flex items-center justify-center text-white shrink-0 shadow-sm">
              <Smartphone className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[16px] font-semibold truncate" style={{ color: textPrimary }}>
                LUMENOS
              </p>
              <p className="text-[12px] truncate" style={{ color: textSecondary }}>
                Liquid Glass · Version 1.0
              </p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0" style={{ color: textSecondary }} />
          </div>
        )}

        {statusMessage && (
          <p
            className="text-center text-[11px] font-medium py-1"
            style={{ color: '#007AFF' }}
          >
            {statusMessage}
          </p>
        )}

        {filteredGroups.map((group) => (
          <div
            key={group.id}
            style={{ backgroundColor: cardBg }}
            className="rounded-[14px] overflow-hidden"
          >
            {group.rows.map((row, idx) => {
              const Icon = row.icon;
              const isLast = idx === group.rows.length - 1;
              return (
                <div key={row.id}>
                  <div
                    role={row.type === 'nav' ? 'button' : undefined}
                    tabIndex={row.type === 'nav' ? 0 : undefined}
                    onClick={row.type === 'nav' ? row.onPress : undefined}
                    onKeyDown={
                      row.type === 'nav'
                        ? (e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              row.onPress?.();
                            }
                          }
                        : undefined
                    }
                    className={`flex items-center gap-3 px-3.5 py-2.5 ${
                      row.type === 'nav' ? 'cursor-pointer active:opacity-70' : ''
                    }`}
                  >
                    <span
                      className="h-[28px] w-[28px] rounded-[7px] flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: row.iconBg }}
                    >
                      <Icon className="h-[16px] w-[16px]" />
                    </span>

                    <span className="flex-1 text-[14.5px] font-normal truncate" style={{ color: textPrimary }}>
                      {row.label}
                    </span>

                    {row.type === 'toggle' ? (
                      <button
                        type="button"
                        role="switch"
                        aria-checked={row.checked}
                        aria-label={row.label}
                        onClick={row.onPress}
                        style={{
                          backgroundColor: row.checked
                            ? '#34C759'
                            : isDark
                              ? '#39393D'
                              : '#E9E9EA',
                        }}
                        className="relative inline-flex h-[28px] w-[48px] shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200"
                      >
                        <span
                          className={`inline-block h-[24px] w-[24px] rounded-full bg-white shadow transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            row.checked ? 'translate-x-[22px]' : 'translate-x-[2px]'
                          }`}
                        />
                      </button>
                    ) : (
                      <div className="flex items-center gap-1 shrink-0">
                        {row.value && (
                          <span className="text-[13.5px]" style={{ color: textSecondary }}>
                            {row.value}
                          </span>
                        )}
                        <ChevronRight className="h-4 w-4 opacity-50" style={{ color: textSecondary }} />
                      </div>
                    )}
                  </div>

                  {row.type === 'wallpapers' && (
                    <div className="px-3.5 pb-3 pl-[54px] grid grid-cols-3 gap-2">
                      {WALLPAPER_PRESETS.map((wp) => {
                        const selected = wp.id === config.wallpaperId;
                        return (
                          <button
                            key={wp.id}
                            type="button"
                            onClick={() => onChangeConfig({ ...config, wallpaperId: wp.id })}
                            className={`rounded-lg py-1.5 text-[11px] font-medium cursor-pointer border transition-colors ${
                              selected
                                ? 'border-[#007AFF] bg-[#007AFF]/12 text-[#007AFF]'
                                : isDark
                                  ? 'border-white/10 text-slate-300'
                                  : 'border-slate-200 text-slate-700'
                            }`}
                          >
                            {wp.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {!isLast && (
                    <div
                      className="h-[0.5px] ml-[54px]"
                      style={{ backgroundColor: divider }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
