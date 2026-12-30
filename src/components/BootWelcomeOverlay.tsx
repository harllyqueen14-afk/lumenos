import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';

export type BootPhase = 'boot' | 'gap' | 'welcome' | 'done';

interface GreetingItem {
  id: string;
  word: string;
  language: string;
  dir?: 'rtl' | 'ltr';
  sizeClass: string;
  fontClass?: string;
}

const GREETINGS: GreetingItem[] = [
  { id: 'en', word: 'Hello', language: 'English', sizeClass: 'text-[56px]' },
  { id: 'fr', word: 'Bonjour', language: 'Français', sizeClass: 'text-[50px]' },
  {
    id: 'ar',
    word: 'مرحباً',
    language: 'العربية',
    dir: 'rtl',
    sizeClass: 'text-[58px]',
    fontClass: 'font-arabic',
  },
  { id: 'es', word: 'Hola', language: 'Español', sizeClass: 'text-[58px]' },
  { id: 'de', word: 'Hallo', language: 'Deutsch', sizeClass: 'text-[56px]' },
  { id: 'ja', word: 'こんにちは', language: '日本語', sizeClass: 'text-[42px]' },
  { id: 'ko', word: '안녕하세요', language: '한국어', sizeClass: 'text-[44px]' },
];

interface BootWelcomeOverlayProps {
  phase: BootPhase;
  onPhaseChange: (next: BootPhase) => void;
  onFinish: () => void;
}

/**
 * Two strictly sequential startup stages:
 * 1) Pure black screen with the official LUMINOUS optical prism logo & wordmark.
 * 2) Clean brief dark breath, then an iPhone-inspired 7-language Welcome screen
 *    crafted with multi-layered Apple Liquid Glass typography and soft refractions.
 */
export function BootWelcomeOverlay({
  phase,
  onPhaseChange,
  onFinish,
}: BootWelcomeOverlayProps) {
  const [greetingIndex, setGreetingIndex] = useState(0);
  const [wordVisible, setWordVisible] = useState(false);

  // Stage 1 -> brief black breath -> Stage 2 (strictly sequential, never overlapping)
  useEffect(() => {
    if (phase === 'boot') {
      setGreetingIndex(0);
      setWordVisible(false);
      const t = window.setTimeout(() => {
        onPhaseChange('gap');
      }, 2700);
      return () => window.clearTimeout(t);
    }
    if (phase === 'gap') {
      const t = window.setTimeout(() => {
        onPhaseChange('welcome');
      }, 420);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [phase, onPhaseChange]);

  // Stage 2: Elegant cycle through all 7 Liquid Glass greetings
  useEffect(() => {
    if (phase !== 'welcome') return undefined;

    // Fade/lift current word in smoothly
    const enterId = window.setTimeout(() => {
      setWordVisible(true);
    }, 60);

    // Begin soft dissolve out before advancing
    const exitId = window.setTimeout(() => {
      setWordVisible(false);
    }, 1680);

    // Advance seamlessly to next greeting (continuous gentle loop until user continues)
    const nextId = window.setTimeout(() => {
      setGreetingIndex((i) => (i + 1) % GREETINGS.length);
    }, 2200);

    return () => {
      window.clearTimeout(enterId);
      window.clearTimeout(exitId);
      window.clearTimeout(nextId);
    };
  }, [phase, greetingIndex]);

  if (phase === 'done') return null;

  /* ---------------- Stage 1: Pure Black LUMINOUS Boot Screen ---------------- */
  if (phase === 'boot' || phase === 'gap') {
    const fadingOut = phase === 'gap';
    return (
      <div
        className={`absolute inset-0 z-50 bg-black flex flex-col items-center justify-center select-none transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          fadingOut ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div
          className={`flex flex-col items-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            fadingOut ? 'scale-[0.94] opacity-0' : 'scale-100 opacity-100'
          }`}
        >
          {/* Official LUMINOUS Emblem */}
          <div className="relative h-24 w-24 flex items-center justify-center luminous-logo-in">
            {/* Soft breathing luminous halo */}
            <div
              className="absolute inset-[-22px] rounded-full blur-2xl luminous-halo"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,255,255,0.34) 0%, rgba(165,212,255,0.16) 42%, rgba(0,0,0,0) 72%)',
              }}
            />

            <svg
              viewBox="0 0 96 96"
              className="relative z-10 h-20 w-20 drop-shadow-[0_0_24px_rgba(255,255,255,0.38)]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="luminousPrism" x1="16" y1="10" x2="80" y2="86" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="48%" stopColor="#DCEBFF" />
                  <stop offset="100%" stopColor="#94A3B8" />
                </linearGradient>
                <radialGradient id="luminousCore" cx="50%" cy="42%" r="48%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="55%" stopColor="#CBE5FF" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Outer fine optical ring */}
              <circle
                cx="48"
                cy="48"
                r="38"
                fill="none"
                stroke="url(#luminousPrism)"
                strokeWidth="1.8"
                opacity="0.72"
              />
              {/* 4-point refracted light star — signature LUMINOUS mark */}
              <path
                d="M48 16 C49.5 34 62 46.5 80 48 C62 49.5 49.5 62 48 80 C46.5 62 34 49.5 16 48 C34 46.5 46.5 34 48 16 Z"
                fill="url(#luminousPrism)"
              />
              {/* Central luminous lens glint */}
              <circle cx="48" cy="48" r="14" fill="url(#luminousCore)" />
              <circle cx="48" cy="48" r="4.5" fill="#FFFFFF" />
            </svg>
          </div>

          {/* Crisp Wordmark */}
          <h1 className="mt-7 text-[19px] font-semibold tracking-[0.42em] pl-[0.42em] text-white luminous-wordmark-in">
            LUMINOUS
          </h1>
        </div>
      </div>
    );
  }

  /* ---------------- Stage 2: Multilingual Liquid Glass Welcome ---------------- */
  const active = GREETINGS[greetingIndex];

  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-between px-6 py-12 overflow-hidden select-none harmony-tab-enter">
      {/* Minimal clean pearlescent backdrop with slow-moving refraction orbs */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(160deg, #E8F0FA 0%, #F4F6FA 42%, #E9ECF5 72%, #DFEBF8 100%)',
        }}
      />
      {/* Drifting optical light sources behind the glass typography */}
      <div
        aria-hidden="true"
        className="absolute -top-16 -left-16 h-64 w-64 rounded-full blur-3xl opacity-75 luminous-orb-a"
        style={{ background: 'radial-gradient(circle, #7CC4FF 0%, rgba(124,196,255,0) 70%)' }}
      />
      <div
        aria-hidden="true"
        className="absolute top-[36%] -right-20 h-72 w-72 rounded-full blur-3xl opacity-65 luminous-orb-b"
        style={{ background: 'radial-gradient(circle, #C4B5FD 0%, rgba(196,181,253,0) 70%)' }}
      />
      <div
        aria-hidden="true"
        className="absolute bottom-[12%] left-[12%] h-64 w-64 rounded-full blur-3xl opacity-60 luminous-orb-c"
        style={{ background: 'radial-gradient(circle, #7DD3FC 0%, rgba(125,211,252,0) 70%)' }}
      />
      <div
        aria-hidden="true"
        className="absolute top-[22%] left-[25%] h-40 w-40 rounded-full blur-2xl opacity-55 luminous-orb-a"
        style={{ background: 'radial-gradient(circle, #F9A8D4 0%, rgba(249,168,212,0) 72%)' }}
      />

      {/* Top quiet minimal spacer */}
      <div className="relative z-10 h-6 flex items-center">
        <span className="text-[10.5px] font-medium tracking-[0.22em] uppercase text-slate-600/60">
          LUMINOUS
        </span>
      </div>

      {/* Center Stage: Liquid Glass Greeting */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center w-full">
        <div
          key={active.id}
          dir={active.dir ?? 'ltr'}
          className={`relative flex flex-col items-center justify-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            wordVisible
              ? 'opacity-100 scale-100 blur-0 translate-y-0'
              : 'opacity-0 scale-[0.92] blur-[10px] translate-y-2'
          }`}
        >
          {/* Ambient refractive caustic glow behind glass letters */}
          <span
            aria-hidden="true"
            className={`absolute inset-0 flex items-center justify-center font-semibold tracking-[-0.04em] leading-none whitespace-nowrap blur-xl opacity-55 select-none pointer-events-none ${active.sizeClass} ${active.fontClass ?? ''}`}
            style={{
              background:
                'linear-gradient(135deg, #38BDF8 0%, #818CF8 50%, #F472B6 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            {active.word}
          </span>

          {/* Deep subtle shadow pass for physical 3D glass thickness */}
          <span
            aria-hidden="true"
            className={`absolute inset-0 flex items-center justify-center font-semibold tracking-[-0.04em] leading-none whitespace-nowrap translate-y-[3px] opacity-35 blur-[1.5px] select-none pointer-events-none ${active.sizeClass} ${active.fontClass ?? ''}`}
            style={{
              color: 'rgba(15, 23, 42, 0.32)',
            }}
          >
            {active.word}
          </span>

          {/* Main translucent Liquid Glass text with moving specular highlight */}
          <span
            className={`relative z-10 font-semibold tracking-[-0.04em] leading-tight whitespace-nowrap liquid-glass-word ${active.sizeClass} ${active.fontClass ?? ''}`}
          >
            {active.word}
          </span>

          {/* Whisper-quiet hairline rim highlight on top contour */}
          <span
            aria-hidden="true"
            className={`pointer-events-none select-none absolute inset-0 z-20 flex items-center justify-center font-semibold tracking-[-0.04em] leading-tight whitespace-nowrap opacity-65 ${active.sizeClass} ${active.fontClass ?? ''}`}
            style={{
              color: 'transparent',
              WebkitTextStroke: '0.85px rgba(255, 255, 255, 0.88)',
              maskImage: 'linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.2) 55%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage:
                'linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.2) 55%, rgba(0,0,0,0) 100%)',
            }}
          >
            {active.word}
          </span>
        </div>

        {/* Quiet language label */}
        <p
          className={`mt-6 text-[12px] font-medium tracking-[0.06em] text-slate-600/75 transition-opacity duration-500 ${
            wordVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {active.language}
        </p>

        {/* Minimal 7-language progress dots */}
        <div className="mt-4 flex items-center gap-1.5">
          {GREETINGS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Show ${item.language} greeting`}
              onClick={() => {
                setWordVisible(false);
                window.setTimeout(() => setGreetingIndex(idx), 160);
              }}
              className={`h-1.5 rounded-full transition-all duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] cursor-pointer ${
                idx === greetingIndex
                  ? 'w-5 bg-slate-800/65'
                  : 'w-1.5 bg-slate-500/25 hover:bg-slate-600/45'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Frosted Liquid Glass Get Started CTA */}
      <div className="relative z-10 w-full flex flex-col items-center gap-2.5">
        <button
          type="button"
          onClick={onFinish}
          className="group inline-flex items-center justify-center gap-1.5 rounded-full px-7 py-3 text-[13.5px] font-semibold text-slate-900 cursor-pointer harmony-press backdrop-blur-2xl border border-white/85"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.48) 100%)',
            boxShadow:
              '0 12px 32px -10px rgba(30, 64, 120, 0.25), inset 0 1px 0 rgba(255,255,255,0.95)',
          }}
        >
          Get Started
          <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  );
}
