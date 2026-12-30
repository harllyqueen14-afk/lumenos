import React from 'react';
import { GlassConfig, WALLPAPER_PRESETS } from '../data/liquidData';

export type MaterialTier = 'ultra-thin' | 'thin' | 'regular' | 'thick';

const TIER_MULTIPLIERS: Record<
  MaterialTier,
  { blur: number; alpha: number; shadowY: number; shadowBlur: number }
> = {
  'ultra-thin': { blur: 0.6, alpha: 0.58, shadowY: 6, shadowBlur: 18 },
  thin: { blur: 0.85, alpha: 0.78, shadowY: 10, shadowBlur: 26 },
  regular: { blur: 1, alpha: 1, shadowY: 14, shadowBlur: 36 },
  thick: { blur: 1.28, alpha: 1.22, shadowY: 20, shadowBlur: 48 },
};

export function useGlassStyle(
  config: GlassConfig,
  tier: MaterialTier = 'regular',
  radiusOverride?: number
): React.CSSProperties {
  const preset =
    WALLPAPER_PRESETS.find((w) => w.id === config.wallpaperId) ?? WALLPAPER_PRESETS[0];
  const isDark = config.mode === 'dark';
  const mult = TIER_MULTIPLIERS[tier];

  const baseTint = isDark ? preset.surfaceTintDark : preset.surfaceTintLight;
  const effectiveBlur = Math.round(config.blurPx * mult.blur);
  const topAlpha = Math.min(0.92, Math.max(0.08, config.surfaceOpacity * mult.alpha * (isDark ? 0.9 : 1.08)));
  const bottomAlpha = Math.min(0.84, Math.max(0.05, config.surfaceOpacity * mult.alpha * (isDark ? 0.64 : 0.82)));
  const rimTop = isDark
    ? Math.min(0.45, config.rimIntensity * 0.34)
    : Math.min(0.95, config.rimIntensity * 0.88);
  const rimBottom = isDark
    ? Math.min(0.2, config.rimIntensity * 0.14)
    : Math.min(0.32, config.rimIntensity * 0.24);
  const shadowColor = isDark
    ? `rgba(0, 0, 0, ${Math.min(0.55, 0.28 + mult.shadowY * 0.008)})`
    : `rgba(15, 23, 42, ${Math.min(0.18, 0.06 + mult.shadowY * 0.004)})`;

  return {
    background: `linear-gradient(155deg, rgba(${baseTint}, ${topAlpha.toFixed(3)}) 0%, rgba(${baseTint}, ${bottomAlpha.toFixed(3)}) 100%)`,
    backdropFilter: `blur(${effectiveBlur}px) saturate(${isDark ? 1.5 : 1.35})`,
    WebkitBackdropFilter: `blur(${effectiveBlur}px) saturate(${isDark ? 1.5 : 1.35})`,
    borderRadius: `${radiusOverride ?? config.cornerRadius}px`,
    border: `1px solid rgba(${isDark ? '255, 255, 255' : '255, 255, 255'}, ${rimTop.toFixed(3)})`,
    boxShadow: `0 ${mult.shadowY}px ${mult.shadowBlur}px -8px ${shadowColor}, inset 0 1px 0 rgba(255, 255, 255, ${rimTop.toFixed(3)}), inset 0 -1px 0 rgba(${isDark ? '255, 255, 255' : '100, 116, 139'}, ${rimBottom.toFixed(3)})`,
  };
}

interface LiquidGlassSurfaceProps {
  config: GlassConfig;
  tier?: MaterialTier;
  radiusOverride?: number;
  className?: string;
  children: React.ReactNode;
}

export function LiquidGlassSurface({
  config,
  tier = 'regular',
  radiusOverride,
  className = '',
  children,
}: LiquidGlassSurfaceProps) {
  const style = useGlassStyle(config, tier, radiusOverride);
  return (
    <div style={style} className={`transition-[background,box-shadow,border-radius] duration-200 ${className}`}>
      {children}
    </div>
  );
}

interface LiquidGlassButtonProps {
  config: GlassConfig;
  variant?: 'primary' | 'secondary' | 'subtle';
  onClick?: () => void;
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
}

export function LiquidGlassButton({
  config,
  variant = 'secondary',
  onClick,
  className = '',
  children,
  ariaLabel,
}: LiquidGlassButtonProps) {
  const preset =
    WALLPAPER_PRESETS.find((w) => w.id === config.wallpaperId) ?? WALLPAPER_PRESETS[0];
  const isDark = config.mode === 'dark';
  const accent = isDark ? preset.accentDark : preset.accentLight;
  const accentRgb = isDark ? preset.accentRgbDark : preset.accentRgbLight;
  const glassStyle = useGlassStyle(config, variant === 'subtle' ? 'ultra-thin' : 'regular', Math.max(12, Math.min(20, config.cornerRadius - 8)));

  const style: React.CSSProperties =
    variant === 'primary'
      ? {
          background: `linear-gradient(180deg, rgba(${accentRgb}, 0.94) 0%, rgba(${accentRgb}, 0.8) 100%)`,
          backdropFilter: `blur(${Math.max(10, config.blurPx * 0.6)}px)`,
          WebkitBackdropFilter: `blur(${Math.max(10, config.blurPx * 0.6)}px)`,
          borderRadius: `${Math.max(12, Math.min(20, config.cornerRadius - 8))}px`,
          border: `1px solid rgba(255, 255, 255, ${isDark ? 0.32 : 0.48})`,
          boxShadow: `0 10px 24px -10px ${accent}, inset 0 1px 0 rgba(255, 255, 255, 0.45)`,
          color: isDark ? '#061529' : '#FFFFFF',
        }
      : {
          ...glassStyle,
          color: isDark ? '#F1F5F9' : '#0F172A',
        };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      style={style}
      className={`min-h-[44px] px-5 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.96] hover:brightness-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 ${className}`}
    >
      {children}
    </button>
  );
}

interface LiquidGlassIconButtonProps {
  config: GlassConfig;
  active?: boolean;
  onClick?: () => void;
  ariaLabel: string;
  children: React.ReactNode;
}

export function LiquidGlassIconButton({
  config,
  active = false,
  onClick,
  ariaLabel,
  children,
}: LiquidGlassIconButtonProps) {
  const preset =
    WALLPAPER_PRESETS.find((w) => w.id === config.wallpaperId) ?? WALLPAPER_PRESETS[0];
  const isDark = config.mode === 'dark';
  const accent = isDark ? preset.accentDark : preset.accentLight;
  const accentRgb = isDark ? preset.accentRgbDark : preset.accentRgbLight;
  const glassStyle = useGlassStyle(config, active ? 'thick' : 'thin', 999);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={active}
      style={{
        ...glassStyle,
        background: active
          ? `linear-gradient(155deg, rgba(${accentRgb}, ${isDark ? 0.34 : 0.22}) 0%, rgba(${accentRgb}, ${isDark ? 0.2 : 0.12}) 100%)`
          : glassStyle.background,
        color: active ? accent : isDark ? '#E2E8F0' : '#0F172A',
      }}
      className="h-11 w-11 inline-flex items-center justify-center cursor-pointer transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.92] focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {children}
    </button>
  );
}

interface LiquidGlassToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  config: GlassConfig;
  ariaLabel: string;
}

export function LiquidGlassToggle({
  checked,
  onChange,
  config,
  ariaLabel,
}: LiquidGlassToggleProps) {
  const preset =
    WALLPAPER_PRESETS.find((w) => w.id === config.wallpaperId) ?? WALLPAPER_PRESETS[0];
  const isDark = config.mode === 'dark';
  const accent = isDark ? preset.accentDark : preset.accentLight;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      style={{
        backgroundColor: checked
          ? accent
          : isDark
            ? 'rgba(255, 255, 255, 0.18)'
            : 'rgba(15, 23, 42, 0.14)',
      }}
      className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border border-white/40 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}
