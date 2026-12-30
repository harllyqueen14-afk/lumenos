import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Layers,
  Palette,
  RotateCcw,
  Sun,
  Moon,
  SlidersHorizontal,
  Wifi,
  BatteryMedium,
  Sparkles,
} from 'lucide-react';
import { GlassConfig, WALLPAPER_PRESETS, WallpaperId } from '../data/liquidData';
import {
  LiquidGlassButton,
  LiquidGlassIconButton,
  LiquidGlassSurface,
  LiquidGlassToggle,
} from './GlassPrimitives';

interface PreviewStudioProps {
  config: GlassConfig;
  onChangeConfig: (next: GlassConfig) => void;
  onResetConfig: () => void;
}

export function PreviewStudio({
  config,
  onChangeConfig,
  onResetConfig,
}: PreviewStudioProps) {
  const [imageError, setImageError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [adaptiveNotifs, setAdaptiveNotifs] = useState(true);
  const [specularEnabled, setSpecularEnabled] = useState(true);
  const [selectedSurfaceNote, setSelectedSurfaceNote] = useState<string>('Regular');
  const [activeIconState, setActiveIconState] = useState<'theme' | 'palette' | 'layers' | 'sliders'>('palette');
  const [clockLabel, setClockLabel] = useState('09:41');

  const preset =
    WALLPAPER_PRESETS.find((w) => w.id === config.wallpaperId) ?? WALLPAPER_PRESETS[0];
  const isDark = config.mode === 'dark';

  useEffect(() => {
    setImageError(false);
  }, [preset.imageUrl]);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      setClockLabel(`${hh}:${mm}`);
    };
    updateClock();
    const timer = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const composeSnippet = `// Live token configuration synced from preview
LiquidGlassTokens(
    themeMode = ${isDark ? 'ThemeMode.DARK' : 'ThemeMode.LIGHT'},
    wallpaperPreset = WallpaperPreset.${
      config.wallpaperId === 'aurora'
        ? 'AURORA_LIGHT'
        : config.wallpaperId === 'obsidian'
          ? 'OBSIDIAN_DARK'
          : 'BOTANICAL_MIST'
    },
    blurRadius = ${config.blurPx}.dp,
    surfaceOpacity = ${config.surfaceOpacity.toFixed(2)}f,
    rimIntensity = ${(specularEnabled ? config.rimIntensity : 0).toFixed(2)}f,
    cornerRadius = ${config.cornerRadius}.dp,
)`;

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(composeSnippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const effectiveConfig: GlassConfig = specularEnabled
    ? config
    : { ...config, rimIntensity: 0.08 };

  const handleSelectWallpaper = (id: WallpaperId) => {
    const target = WALLPAPER_PRESETS.find((w) => w.id === id);
    if (!target) return;
    onChangeConfig({
      ...config,
      wallpaperId: id,
      mode: target.recommendedMode,
    });
  };

  const primaryText = isDark ? 'text-slate-100' : 'text-slate-900';
  const secondaryText = isDark ? 'text-slate-300' : 'text-slate-700';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-600';

  return (
    <section className="mx-auto max-w-[1240px] px-5 sm:px-8 py-8 lg:py-10">
      {/* Editorial Section Intro */}
      <div className="mb-8 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-[0.02em] text-slate-500 dark:text-slate-400">
            Milestone 1 · Foundation Preview · Jetpack Compose Visual Identity
          </p>
          <h1
            className="mt-2 text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-slate-900 dark:text-slate-100"
            style={{ textWrap: 'balance' }}
          >
            Liquid Glass optical system for Android
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
            Translucent surfaces, real backdrop blur, directional specular rims, and dynamic wallpaper accents built as a modular non-root Android foundation.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetConfig}
          className="inline-flex min-h-[40px] items-center gap-2 self-start lg:self-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Material
        </button>
      </div>

      {/* Main Split: Live Liquid Glass Canvas + Material Studio Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Dominant Focal Anchor: Live Full-Bleed Liquid Glass Stage */}
        <div className="lg:col-span-7 xl:col-span-8">
          <div
            className="relative overflow-hidden rounded-[32px] border border-slate-200/80 dark:border-slate-800 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.22)] dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65)] min-h-[640px] sm:min-h-[680px] flex items-center justify-center p-5 sm:p-10"
            style={{ background: preset.fallbackGradient }}
          >
            {/* Generated High-Resolution Wallpaper Backdrop */}
            {!imageError && (
              <img
                src={preset.imageUrl}
                alt={`${preset.name} optical wallpaper`}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="absolute inset-0 h-full w-full object-cover scale-[1.03] transition-opacity duration-500"
              />
            )}

            {/* Subtle legibility vignette */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: isDark
                  ? 'linear-gradient(180deg, rgba(6,10,18,0.22) 0%, rgba(6,10,18,0.34) 100%)'
                  : 'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(226,236,248,0.18) 100%)',
              }}
            />

            {/* Interactive Preview Phone Canvas (mirrors PreviewScreen.kt) */}
            <div className="relative z-10 w-full max-w-[390px] flex flex-col gap-4">
              {/* Quiet OS Status Bar Simulation (documented as in-app chrome) */}
              <div className={`flex items-center justify-between px-3 text-xs font-medium ${primaryText}`}>
                <span className="tabular-nums tracking-tight">{clockLabel}</span>
                <div className="flex items-center gap-2 opacity-85">
                  <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                  <BatteryMedium className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>

              {/* Hero Liquid Glass Panel */}
              <LiquidGlassSurface config={effectiveConfig} tier="regular" className="p-6">
                <p className={`text-xs font-medium ${mutedText}`}>
                  {preset.name} · {isDark ? 'Dark Glass' : 'Light Glass'}
                </p>
                <div
                  className={`mt-1.5 text-[46px] leading-[1.04] font-semibold tracking-[-0.04em] tabular-nums ${primaryText}`}
                >
                  {clockLabel}
                </div>
                <p className={`mt-2.5 text-[14px] leading-relaxed ${secondaryText}`}>
                  Translucent glass layers preserve background depth through optical blur, soft shadows, and specular edge highlights.
                </p>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  <LiquidGlassButton
                    config={effectiveConfig}
                    variant="primary"
                    onClick={() =>
                      onChangeConfig({
                        ...config,
                        mode: isDark ? 'light' : 'dark',
                      })
                    }
                    className="flex-1"
                  >
                    {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    {isDark ? 'Light Mode' : 'Dark Mode'}
                  </LiquidGlassButton>
                  <LiquidGlassButton
                    config={effectiveConfig}
                    variant="secondary"
                    onClick={() => {
                      const nextIdx =
                        (WALLPAPER_PRESETS.findIndex((w) => w.id === config.wallpaperId) + 1) %
                        WALLPAPER_PRESETS.length;
                      handleSelectWallpaper(WALLPAPER_PRESETS[nextIdx].id);
                    }}
                    className="flex-1"
                  >
                    <Palette className="h-4 w-4" />
                    Cycle Tint
                  </LiquidGlassButton>
                </div>
              </LiquidGlassSurface>

              {/* Circular Glass Action Row */}
              <div className="flex items-center justify-between px-1">
                <LiquidGlassIconButton
                  config={effectiveConfig}
                  active={activeIconState === 'theme'}
                  ariaLabel="Toggle appearance mode"
                  onClick={() => {
                    setActiveIconState('theme');
                    onChangeConfig({ ...config, mode: isDark ? 'light' : 'dark' });
                  }}
                >
                  {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                </LiquidGlassIconButton>

                <LiquidGlassIconButton
                  config={effectiveConfig}
                  active={activeIconState === 'palette'}
                  ariaLabel="Switch dynamic wallpaper preset"
                  onClick={() => {
                    setActiveIconState('palette');
                    const nextIdx =
                      (WALLPAPER_PRESETS.findIndex((w) => w.id === config.wallpaperId) + 1) %
                      WALLPAPER_PRESETS.length;
                    handleSelectWallpaper(WALLPAPER_PRESETS[nextIdx].id);
                  }}
                >
                  <Palette className="h-4 w-4" />
                </LiquidGlassIconButton>

                <LiquidGlassIconButton
                  config={effectiveConfig}
                  active={activeIconState === 'layers'}
                  ariaLabel="Adjust glass blur preset"
                  onClick={() => {
                    setActiveIconState('layers');
                    const nextBlur = config.blurPx >= 28 ? 12 : config.blurPx >= 18 ? 32 : 24;
                    setSelectedSurfaceNote(
                      nextBlur === 32 ? 'Thick' : nextBlur === 12 ? 'Ultra Thin' : 'Regular'
                    );
                    onChangeConfig({ ...config, blurPx: nextBlur });
                  }}
                >
                  <Layers className="h-4 w-4" />
                </LiquidGlassIconButton>

                <LiquidGlassIconButton
                  config={effectiveConfig}
                  active={activeIconState === 'sliders'}
                  ariaLabel="Toggle specular rim reflection"
                  onClick={() => {
                    setActiveIconState('sliders');
                    setSpecularEnabled((v) => !v);
                  }}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                </LiquidGlassIconButton>
              </div>

              {/* Translucent Controls Panel */}
              <LiquidGlassSurface config={effectiveConfig} tier="thin" className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className={`text-[15px] font-semibold ${primaryText}`}>
                      Material Surface
                    </h2>
                    <p className={`text-xs ${mutedText} mt-0.5 tabular-nums`}>
                      {selectedSurfaceNote} · {config.blurPx}px blur · {Math.round(config.surfaceOpacity * 100)}% fill
                    </p>
                  </div>
                  <LiquidGlassToggle
                    checked={adaptiveNotifs}
                    onChange={setAdaptiveNotifs}
                    config={effectiveConfig}
                    ariaLabel="Toggle adaptive glass tinting"
                  />
                </div>

                <div className="mt-4 h-px w-full bg-current opacity-10" />

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <LiquidGlassSurface
                    config={effectiveConfig}
                    tier="ultra-thin"
                    radiusOverride={Math.max(12, config.cornerRadius - 10)}
                    className="p-3.5"
                  >
                    <p className={`text-[11px] font-medium ${mutedText}`}>Typography</p>
                    <p className={`mt-1 text-base font-semibold tracking-tight ${primaryText}`}>
                      Aa Bb 09
                    </p>
                  </LiquidGlassSurface>

                  <LiquidGlassSurface
                    config={effectiveConfig}
                    tier="thick"
                    radiusOverride={Math.max(12, config.cornerRadius - 10)}
                    className="p-3.5"
                  >
                    <p className={`text-[11px] font-medium ${mutedText}`}>Specular Rim</p>
                    <p className={`mt-1 text-base font-semibold tabular-nums ${primaryText}`}>
                      {specularEnabled ? `${Math.round(config.rimIntensity * 100)}%` : 'Off'}
                    </p>
                  </LiquidGlassSurface>
                </div>

                {adaptiveNotifs && (
                  <div className="mt-4 flex items-start gap-2.5 text-xs leading-relaxed">
                    <Sparkles className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${secondaryText}`} aria-hidden="true" />
                    <span className={secondaryText}>
                      Dynamic wallpaper tinting adapts accent luminance automatically between Light and Dark modes.
                    </span>
                  </div>
                )}
              </LiquidGlassSurface>
            </div>
          </div>
        </div>

        {/* Right Column: Live Studio Inspector & Compose Code Output */}
        <aside className="lg:col-span-5 xl:col-span-4 flex flex-col gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Theme & Material Inspector
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Adjust live Liquid Glass optical parameters and preview updates instantly.
            </p>

            {/* Light / Dark Segmented Control */}
            <div className="mt-5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                Appearance
              </span>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
                <button
                  type="button"
                  onClick={() => onChangeConfig({ ...config, mode: 'light' })}
                  className={`min-h-[38px] rounded-lg px-3 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                    !isDark
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => onChangeConfig({ ...config, mode: 'dark' })}
                  className={`min-h-[38px] rounded-lg px-3 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                    isDark
                      ? 'bg-slate-950 text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  Dark
                </button>
              </div>
            </div>

            {/* Dynamic Wallpaper Presets */}
            <div className="mt-5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                Wallpaper Backdrop
              </span>
              <div className="grid grid-cols-3 gap-2">
                {WALLPAPER_PRESETS.map((wp) => {
                  const selected = wp.id === config.wallpaperId;
                  return (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() => handleSelectWallpaper(wp.id)}
                      className={`group flex flex-col items-start rounded-xl border p-1.5 text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-sky-600 dark:border-sky-400 bg-sky-50/60 dark:bg-sky-950/30'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div
                        className="w-full aspect-[4/3] rounded-lg overflow-hidden"
                        style={{ background: wp.fallbackGradient }}
                      >
                        <img
                          src={wp.imageUrl}
                          alt={wp.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <span className="mt-1.5 px-0.5 text-[11px] font-medium text-slate-800 dark:text-slate-200 truncate w-full">
                        {wp.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="my-5 h-px bg-slate-200/80 dark:bg-slate-800" />

            {/* Sliders */}
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <label htmlFor="blur-slider" className="font-medium text-slate-700 dark:text-slate-300">
                    Backdrop Blur
                  </label>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {config.blurPx} px
                  </span>
                </div>
                <input
                  id="blur-slider"
                  type="range"
                  min={4}
                  max={40}
                  step={1}
                  value={config.blurPx}
                  onChange={(e) =>
                    onChangeConfig({ ...config, blurPx: Number(e.target.value) })
                  }
                  className="liquid-range w-full"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <label htmlFor="opacity-slider" className="font-medium text-slate-700 dark:text-slate-300">
                    Surface Opacity
                  </label>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {Math.round(config.surfaceOpacity * 100)}%
                  </span>
                </div>
                <input
                  id="opacity-slider"
                  type="range"
                  min={0.18}
                  max={0.82}
                  step={0.02}
                  value={config.surfaceOpacity}
                  onChange={(e) =>
                    onChangeConfig({ ...config, surfaceOpacity: Number(e.target.value) })
                  }
                  className="liquid-range w-full"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <label htmlFor="rim-slider" className="font-medium text-slate-700 dark:text-slate-300">
                    Specular Rim Highlight
                  </label>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {Math.round(config.rimIntensity * 100)}%
                  </span>
                </div>
                <input
                  id="rim-slider"
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.02}
                  value={config.rimIntensity}
                  onChange={(e) => {
                    setSpecularEnabled(true);
                    onChangeConfig({ ...config, rimIntensity: Number(e.target.value) });
                  }}
                  className="liquid-range w-full"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <label htmlFor="radius-slider" className="font-medium text-slate-700 dark:text-slate-300">
                    Corner Radius
                  </label>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {config.cornerRadius} dp
                  </span>
                </div>
                <input
                  id="radius-slider"
                  type="range"
                  min={14}
                  max={36}
                  step={1}
                  value={config.cornerRadius}
                  onChange={(e) =>
                    onChangeConfig({ ...config, cornerRadius: Number(e.target.value) })
                  }
                  className="liquid-range w-full"
                />
              </div>
            </div>
          </div>

          {/* Live Synced Compose Snippet */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Compose Token Output
              </h3>
              <button
                type="button"
                onClick={handleCopySnippet}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 text-[12px] leading-relaxed font-mono text-slate-200">
              <code>{composeSnippet}</code>
            </pre>
          </div>
        </aside>
      </div>
    </section>
  );
}
