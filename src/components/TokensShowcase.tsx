import { useState } from 'react';
import { Bell, Lock, Palette, Search, Volume2, Wifi } from 'lucide-react';
import {
  GLASS_TIERS,
  GlassConfig,
  TYPOGRAPHY_SCALE,
  WALLPAPER_PRESETS,
} from '../data/liquidData';
import {
  LiquidGlassButton,
  LiquidGlassIconButton,
  LiquidGlassSurface,
  LiquidGlassToggle,
} from './GlassPrimitives';

interface TokensShowcaseProps {
  config: GlassConfig;
  onChangeConfig: (next: GlassConfig) => void;
}

export function TokensShowcase({ config, onChangeConfig }: TokensShowcaseProps) {
  const [toggleA, setToggleA] = useState(true);
  const [toggleB, setToggleB] = useState(false);
  const [selectedSegment, setSelectedSegment] = useState<'Glass' | 'Motion' | 'Type'>('Glass');
  const [sampleLevel, setSampleLevel] = useState(68);
  const [actionNotice, setActionNotice] = useState<string>('Tap any control to verify feedback.');

  const preset =
    WALLPAPER_PRESETS.find((w) => w.id === config.wallpaperId) ?? WALLPAPER_PRESETS[0];
  const isDark = config.mode === 'dark';
  const primaryText = isDark ? 'text-slate-100' : 'text-slate-900';
  const mutedText = isDark ? 'text-slate-300' : 'text-slate-700';

  return (
    <section className="mx-auto max-w-[1240px] px-5 sm:px-8 py-8 lg:py-10 space-y-10">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Module :designsystem · Reusable Components & Material Tokens
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-slate-900 dark:text-slate-100">
          Liquid Glass Design System
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
          Optical surface hierarchy, interactive button variants, controls, and typographic scales synchronized directly with the Jetpack Compose modules in /android/designsystem.
        </p>
      </div>

      {/* Live Optical Surface Ladder over Generated Wallpaper */}
      <div
        className="relative overflow-hidden rounded-[28px] border border-slate-200 dark:border-slate-800 p-6 sm:p-8"
        style={{ background: preset.fallbackGradient }}
      >
        <img
          src={preset.imageUrl}
          alt={preset.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: isDark ? 'rgba(6, 10, 18, 0.28)' : 'rgba(255, 255, 255, 0.08)',
          }}
        />

        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
            <h2 className={`text-lg font-semibold ${primaryText}`}>
              Surface Elevation Hierarchy
            </h2>
            <span className={`text-xs font-medium ${mutedText}`}>
              {preset.name} · {isDark ? 'Dark' : 'Light'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {GLASS_TIERS.map((tier) => (
              <LiquidGlassSurface
                key={tier.id}
                config={config}
                tier={tier.id}
                className="p-5 flex flex-col justify-between min-h-[172px]"
              >
                <div>
                  <p className={`text-xs font-mono ${mutedText}`}>{tier.token.replace('GlassMaterial.', '')}</p>
                  <h3 className={`mt-1.5 text-lg font-semibold ${primaryText}`}>{tier.label}</h3>
                </div>
                <div className="mt-4">
                  <p className={`text-xs leading-relaxed ${mutedText}`}>{tier.usage}</p>
                  <p className={`mt-2 text-[11px] font-mono tabular-nums ${mutedText}`}>
                    Border {tier.borderWidth} · Blur {Math.round(config.blurPx * tier.blurMultiplier)}px
                  </p>
                </div>
              </LiquidGlassSurface>
            ))}
          </div>

          {/* Interactive Component Matrix over same optical backdrop */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-5">
            <LiquidGlassSurface config={config} tier="regular" className="p-6">
              <h3 className={`text-base font-semibold ${primaryText}`}>Glass Button Variants</h3>
              <p className={`mt-1 text-xs ${mutedText}`}>{actionNotice}</p>

              <div className="mt-5 flex flex-wrap gap-3">
                <LiquidGlassButton
                  config={config}
                  variant="primary"
                  onClick={() => setActionNotice('Primary tinted glass action pressed.')}
                >
                  Primary
                </LiquidGlassButton>
                <LiquidGlassButton
                  config={config}
                  variant="secondary"
                  onClick={() => setActionNotice('Secondary frosted glass action pressed.')}
                >
                  Frosted
                </LiquidGlassButton>
                <LiquidGlassButton
                  config={config}
                  variant="subtle"
                  onClick={() => setActionNotice('Subtle ultra-thin glass action pressed.')}
                >
                  Subtle
                </LiquidGlassButton>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <LiquidGlassIconButton
                  config={config}
                  active
                  ariaLabel="Wi-Fi icon button"
                  onClick={() => setActionNotice('Circular active icon button tapped.')}
                >
                  <Wifi className="h-4 w-4" />
                </LiquidGlassIconButton>
                <LiquidGlassIconButton
                  config={config}
                  ariaLabel="Notification icon button"
                  onClick={() => setActionNotice('Notification glass trigger tapped.')}
                >
                  <Bell className="h-4 w-4" />
                </LiquidGlassIconButton>
                <LiquidGlassIconButton
                  config={config}
                  ariaLabel="Search icon button"
                  onClick={() => setActionNotice('Search glass trigger tapped.')}
                >
                  <Search className="h-4 w-4" />
                </LiquidGlassIconButton>
                <LiquidGlassIconButton
                  config={config}
                  ariaLabel="Lock icon button"
                  onClick={() => setActionNotice('Lock surface trigger tapped.')}
                >
                  <Lock className="h-4 w-4" />
                </LiquidGlassIconButton>
              </div>
            </LiquidGlassSurface>

            <LiquidGlassSurface config={config} tier="thin" className="p-6 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <span className={`text-sm font-medium ${primaryText}`}>Frosted Switches</span>
                <div className="flex items-center gap-3">
                  <LiquidGlassToggle
                    checked={toggleA}
                    onChange={(v) => {
                      setToggleA(v);
                      setActionNotice(`Switch A turned ${v ? 'On' : 'Off'}.`);
                    }}
                    config={config}
                    ariaLabel="Toggle A"
                  />
                  <LiquidGlassToggle
                    checked={toggleB}
                    onChange={(v) => {
                      setToggleB(v);
                      setActionNotice(`Switch B turned ${v ? 'On' : 'Off'}.`);
                    }}
                    config={config}
                    ariaLabel="Toggle B"
                  />
                </div>
              </div>

              <div>
                <div className={`flex items-center justify-between text-xs mb-2 ${mutedText}`}>
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Volume2 className="h-3.5 w-3.5" />
                    Refraction Intensity Sample
                  </span>
                  <span className="font-mono tabular-nums">{sampleLevel}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={sampleLevel}
                  onChange={(e) => setSampleLevel(Number(e.target.value))}
                  aria-label="Refraction intensity sample"
                  className="liquid-range w-full"
                />
              </div>

              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/5 dark:bg-white/10">
                {(['Glass', 'Motion', 'Type'] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setSelectedSegment(item);
                      setActionNotice(`Segmented control switched to ${item}.`);
                    }}
                    className={`min-h-[38px] rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                      selectedSegment === item
                        ? isDark
                          ? 'bg-slate-900/90 text-white shadow-sm'
                          : 'bg-white/90 text-slate-900 shadow-sm'
                        : mutedText
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </LiquidGlassSurface>
          </div>
        </div>
      </div>

      {/* Typography Scale Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Typography Hierarchy
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tabular numerals applied to clocks, sliders, and measurements.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChangeConfig({
                ...config,
                mode: config.mode === 'dark' ? 'light' : 'dark',
              })
            }
            className="inline-flex min-h-[36px] items-center gap-1.5 self-start sm:self-auto rounded-lg border border-slate-200 dark:border-slate-700 px-3 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Palette className="h-3.5 w-3.5" />
            Switch to {isDark ? 'Light' : 'Dark'}
          </button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {TYPOGRAPHY_SCALE.map((entry) => (
            <div
              key={entry.name}
              className="px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
            >
              <div className="lg:col-span-4">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {entry.name}
                </p>
                <p className="mt-0.5 text-xs font-mono text-slate-500 dark:text-slate-400">
                  {entry.composeToken}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {entry.size} · {entry.weight} · {entry.tracking}
                </p>
              </div>
              <div className={`lg:col-span-8 text-slate-900 dark:text-slate-100 ${entry.className}`}>
                {entry.sample}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Color Swatch Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {WALLPAPER_PRESETS.map((wp) => {
          const swatch = isDark ? wp.accentDark : wp.accentLight;
          return (
            <button
              key={wp.id}
              type="button"
              onClick={() => onChangeConfig({ ...config, wallpaperId: wp.id })}
              className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                config.wallpaperId === wp.id
                  ? 'border-sky-600 dark:border-sky-400 bg-sky-50/40 dark:bg-sky-950/20'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div
                className="h-12 w-12 rounded-xl shrink-0 shadow-inner border border-white/40"
                style={{ backgroundColor: swatch }}
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {wp.name} Accent
                </p>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {swatch} · {isDark ? 'Dark' : 'Light'}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
