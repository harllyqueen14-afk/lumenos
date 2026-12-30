import { useMemo, useState } from 'react';
import {
  CalendarClock,
  Check,
  ChevronLeft,
  Globe,
  Lock,
  MapPin,
  Moon,
  Search,
  Signal,
  Sparkles,
  Sun,
  User,
  Wifi,
} from 'lucide-react';
import { GlassConfig } from '../data/liquidData';
import { LiquidGlassSurface } from './GlassPrimitives';

export type MotionPresetId = 'crisp' | 'fluid' | 'gentle';

export interface SetupProfile {
  completed: boolean;
  language: string;
  region: string;
  firstName: string;
  lastName: string;
  wifiNetwork: string | null;
  simMode: 'esim' | 'physical' | 'none';
  mobileDataEnabled: boolean;
  autoDateTime: boolean;
  use24Hour: boolean;
  accountMode: 'account' | 'guest';
  accountEmail: string;
}

export const SETUP_STORAGE_KEY = 'lumenos_setup_profile_v1';
export const SETUP_DONE_KEY = 'lumenos_setup_completed_v1';

export const DEFAULT_SETUP_PROFILE: SetupProfile = {
  completed: false,
  language: 'English',
  region: 'United States',
  firstName: '',
  lastName: '',
  wifiNetwork: null,
  simMode: 'esim',
  mobileDataEnabled: true,
  autoDateTime: true,
  use24Hour: true,
  accountMode: 'guest',
  accountEmail: '',
};

const LANGUAGES = [
  { id: 'English', native: 'English', sub: 'United States' },
  { id: 'French', native: 'Français', sub: 'France' },
  { id: 'Arabic', native: 'العربية', sub: 'MENA' },
  { id: 'Spanish', native: 'Español', sub: 'España' },
  { id: 'German', native: 'Deutsch', sub: 'Deutschland' },
  { id: 'Japanese', native: '日本語', sub: '日本' },
  { id: 'Korean', native: '한국어', sub: '대한민국' },
];

const REGIONS = [
  'United States',
  'France',
  'Morocco',
  'Algeria',
  'Tunisia',
  'Spain',
  'Germany',
  'United Kingdom',
  'Canada',
  'Japan',
  'South Korea',
  'United Arab Emirates',
];

const WIFI_NETWORKS = [
  { name: 'Luminous Fiber 5G', secured: true, strength: 'Strong' },
  { name: 'Studio Glass', secured: true, strength: 'Strong' },
  { name: 'Aurora Mesh', secured: true, strength: 'Good' },
  { name: 'Guest Lounge', secured: false, strength: 'Fair' },
];

const TOTAL_STEPS = 8;

interface SetupWizardOverlayProps {
  config: GlassConfig;
  motionPreset: MotionPresetId;
  isDefaultHome: boolean;
  notifAccessGranted: boolean;
  usageAccessGranted: boolean;
  initialProfile?: SetupProfile;
  onChangeConfig: (next: GlassConfig) => void;
  onChangeMotionPreset: (next: MotionPresetId) => void;
  onToggleDefaultHome: () => void;
  onToggleNotifAccess: () => void;
  onToggleUsageAccess: () => void;
  onComplete: (profile?: SetupProfile) => void;
}

export function loadSavedSetupProfile(): SetupProfile {
  try {
    const raw = window.localStorage.getItem(SETUP_STORAGE_KEY);
    if (raw) {
      return { ...DEFAULT_SETUP_PROFILE, ...JSON.parse(raw) };
    }
  } catch {
    // Ignore storage issues
  }
  return DEFAULT_SETUP_PROFILE;
}

export function isSetupCompleted(): boolean {
  try {
    return window.localStorage.getItem(SETUP_DONE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveSetupProfile(profile: SetupProfile) {
  try {
    window.localStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(profile));
    window.localStorage.setItem(SETUP_DONE_KEY, String(profile.completed));
  } catch {
    // Ignore storage issues
  }
}

export function clearSetupCompletion() {
  try {
    window.localStorage.removeItem(SETUP_DONE_KEY);
  } catch {
    // Ignore storage issues
  }
}

/**
 * Complete 8-step iPhone-inspired LUMINOUS First-Time Setup Wizard:
 * 1. Language  2. Country & Region  3. Personal Info  4. Wi-Fi
 * 5. Mobile & SIM  6. Date, Time & Prefs  7. Optional Account / Guest
 * 8. Final Confirmation
 */
export function SetupWizardOverlay({
  config,
  motionPreset,
  initialProfile,
  onChangeConfig,
  onChangeMotionPreset,
  onComplete,
}: SetupWizardOverlayProps) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<SetupProfile>(() => ({
    ...DEFAULT_SETUP_PROFILE,
    ...(initialProfile ?? loadSavedSetupProfile()),
  }));
  const [regionQuery, setRegionQuery] = useState('');
  const [selectedWifiDraft, setSelectedWifiDraft] = useState<string | null>(null);
  const [wifiPassword, setWifiPassword] = useState('');
  const [accountTab, setAccountTab] = useState<'create' | 'signin'>('create');
  const [accountPassword, setAccountPassword] = useState('');

  const isDark = config.mode === 'dark';
  const primaryText = isDark ? 'text-white' : 'text-slate-900';
  const mutedText = isDark ? 'text-slate-300/80' : 'text-slate-600';

  const filteredRegions = useMemo(() => {
    const q = regionQuery.trim().toLowerCase();
    return q ? REGIONS.filter((r) => r.toLowerCase().includes(q)) : REGIONS;
  }, [regionQuery]);

  const displayName =
    profile.firstName.trim() || profile.lastName.trim()
      ? `${profile.firstName.trim()} ${profile.lastName.trim()}`.trim()
      : 'Guest Profile';

  const goNext = () => {
    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1);
    } else {
      const doneProfile: SetupProfile = { ...profile, completed: true };
      saveSetupProfile(doneProfile);
      onComplete(doneProfile);
    }
  };

  const handleSkip = () => {
    if (step === 6) {
      // Explicitly record local guest profile when skipping LUMINOUS account
      setProfile((prev) => ({ ...prev, accountMode: 'guest', accountEmail: '' }));
    }
    if (step === 3) {
      setSelectedWifiDraft(null);
      setWifiPassword('');
    }
    goNext();
  };

  const handleFinishWithSave = () => {
    const finalized: SetupProfile = {
      ...profile,
      accountMode: profile.accountEmail.trim() ? 'account' : 'guest',
      completed: true,
    };
    saveSetupProfile(finalized);
    onComplete(finalized);
  };

  const fieldClasses = `w-full rounded-2xl border px-3.5 py-2.5 text-[13px] outline-none transition-colors ${
    isDark
      ? 'bg-white/10 border-white/15 text-white placeholder:text-slate-400 focus:border-sky-400'
      : 'bg-white/80 border-white text-slate-900 placeholder:text-slate-400 focus:border-[#007AFF] shadow-sm'
  }`;

  const renderStepIcon = (icon: React.ReactNode) => (
    <div
      className="h-11 w-11 rounded-[14px] flex items-center justify-center mx-auto mb-2.5 shadow-sm"
      style={{
        background: 'linear-gradient(180deg, #38BDF8 0%, #007AFF 100%)',
        color: '#FFFFFF',
      }}
    >
      {icon}
    </div>
  );

  return (
    <div
      className="absolute inset-0 z-40 flex flex-col justify-between px-4 pt-4 pb-4 backdrop-blur-3xl overflow-hidden"
      style={{
        background: isDark
          ? 'linear-gradient(165deg, rgba(10,14,22,0.95) 0%, rgba(16,22,36,0.94) 100%)'
          : 'linear-gradient(165deg, rgba(241,246,253,0.95) 0%, rgba(232,240,250,0.96) 100%)',
      }}
    >
      {/* Top Bar: Step Progress Indicator + Prominent Skip Button */}
      <div className="shrink-0 space-y-2.5">
        <div className="flex items-center justify-between gap-2 min-h-[28px]">
          <button
            type="button"
            onClick={() => (step > 0 ? setStep((s) => s - 1) : handleSkip())}
            className="inline-flex items-center gap-0.5 text-[12px] font-semibold text-[#007AFF] cursor-pointer harmony-press whitespace-nowrap"
          >
            {step > 0 ? (
              <>
                <ChevronLeft className="h-4 w-4" />
                Back
              </>
            ) : (
              <span className="opacity-70 text-[11px]">Setup</span>
            )}
          </button>

          <span className={`text-[11px] font-medium tabular-nums ${mutedText}`}>
            Step {step + 1} of {TOTAL_STEPS}
          </span>

          {step < TOTAL_STEPS - 1 ? (
            <button
              type="button"
              onClick={handleSkip}
              className="text-[12px] font-semibold text-[#007AFF] hover:opacity-80 cursor-pointer harmony-press whitespace-nowrap px-1"
            >
              Skip
            </button>
          ) : (
            <span className="w-8" />
          )}
        </div>

        {/* 8-Step Liquid Glass Progress Bar */}
        <div className="grid grid-cols-8 gap-1">
          {Array.from({ length: TOTAL_STEPS }).map((_, idx) => (
            <div
              key={idx}
              className={`h-1 rounded-full transition-all duration-350 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                idx <= step
                  ? 'bg-[#007AFF]'
                  : isDark
                    ? 'bg-white/15'
                    : 'bg-slate-900/12'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Main Scrollable Step Content */}
      <div
        key={step}
        className="flex-1 overflow-y-auto harmony-scroll py-3 min-h-0 harmony-card-swap"
      >
        {/* STEP 1: Language Selection */}
        {step === 0 && (
          <div className="space-y-3">
            <div className="text-center">
              {renderStepIcon(<Globe className="h-5 w-5" />)}
              <h2 className={`text-[21px] font-bold tracking-[-0.03em] ${primaryText}`}>
                Language
              </h2>
              <p className={`mt-1 text-[11.5px] leading-relaxed ${mutedText}`}>
                Choose your preferred system language.
              </p>
            </div>
            <div className="space-y-1.5">
              {LANGUAGES.map((lang) => {
                const selected = profile.language === lang.id;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => setProfile((p) => ({ ...p, language: lang.id }))}
                    className="w-full text-left cursor-pointer harmony-press"
                  >
                    <LiquidGlassSurface
                      config={config}
                      tier={selected ? 'regular' : 'ultra-thin'}
                      radiusOverride={16}
                      className={`px-3.5 py-2.5 flex items-center justify-between ${
                        selected ? 'ring-1 ring-[#007AFF]' : ''
                      }`}
                    >
                      <div>
                        <p className={`text-[13px] font-semibold ${primaryText}`}>{lang.native}</p>
                        <p className={`text-[10.5px] ${mutedText}`}>{lang.sub}</p>
                      </div>
                      {selected && <Check className="h-4 w-4 text-[#007AFF] shrink-0" />}
                    </LiquidGlassSurface>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: Country & Region Selection */}
        {step === 1 && (
          <div className="space-y-3">
            <div className="text-center">
              {renderStepIcon(<MapPin className="h-5 w-5" />)}
              <h2 className={`text-[21px] font-bold tracking-[-0.03em] ${primaryText}`}>
                Country or Region
              </h2>
              <p className={`mt-1 text-[11.5px] leading-relaxed ${mutedText}`}>
                Sets regional formats, calendars, and local defaults.
              </p>
            </div>
            <div className={`flex items-center gap-2 rounded-2xl border px-3 py-2 ${isDark ? 'bg-white/10 border-white/15' : 'bg-white/80 border-white shadow-sm'}`}>
              <Search className={`h-3.5 w-3.5 shrink-0 ${mutedText}`} />
              <input
                type="text"
                value={regionQuery}
                onChange={(e) => setRegionQuery(e.target.value)}
                placeholder="Search country or region"
                className={`w-full bg-transparent text-xs outline-none ${primaryText}`}
              />
            </div>
            <div className="space-y-1.5">
              {filteredRegions.map((reg) => {
                const selected = profile.region === reg;
                return (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => setProfile((p) => ({ ...p, region: reg }))}
                    className="w-full text-left cursor-pointer harmony-press"
                  >
                    <LiquidGlassSurface
                      config={config}
                      tier={selected ? 'regular' : 'ultra-thin'}
                      radiusOverride={15}
                      className={`px-3.5 py-2.5 flex items-center justify-between ${
                        selected ? 'ring-1 ring-[#007AFF]' : ''
                      }`}
                    >
                      <span className={`text-[13px] font-medium ${primaryText}`}>{reg}</span>
                      {selected && <Check className="h-4 w-4 text-[#007AFF] shrink-0" />}
                    </LiquidGlassSurface>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: Personal Information */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="text-center">
              {renderStepIcon(<User className="h-5 w-5" />)}
              <h2 className={`text-[21px] font-bold tracking-[-0.03em] ${primaryText}`}>
                About You
              </h2>
              <p className={`mt-1 text-[11.5px] leading-relaxed ${mutedText}`}>
                Personalize your local device profile. Skip to stay as Guest.
              </p>
            </div>
            <div className="space-y-3">
              <div>
                <label className={`block text-[11px] font-semibold mb-1.5 px-1 ${mutedText}`}>
                  First Name
                </label>
                <input
                  type="text"
                  value={profile.firstName}
                  onChange={(e) => setProfile((p) => ({ ...p, firstName: e.target.value }))}
                  placeholder="Optional"
                  className={fieldClasses}
                />
              </div>
              <div>
                <label className={`block text-[11px] font-semibold mb-1.5 px-1 ${mutedText}`}>
                  Last Name
                </label>
                <input
                  type="text"
                  value={profile.lastName}
                  onChange={(e) => setProfile((p) => ({ ...p, lastName: e.target.value }))}
                  placeholder="Optional"
                  className={fieldClasses}
                />
              </div>
            </div>
            <LiquidGlassSurface config={config} tier="thin" radiusOverride={18} className="p-3.5 text-[11.5px] leading-relaxed">
              <p className={mutedText}>
                Stored locally on this device only. No account or cloud upload is required.
              </p>
            </LiquidGlassSurface>
          </div>
        )}

        {/* STEP 4: Wi-Fi Network Connection */}
        {step === 3 && (
          <div className="space-y-3">
            <div className="text-center">
              {renderStepIcon(<Wifi className="h-5 w-5" />)}
              <h2 className={`text-[21px] font-bold tracking-[-0.03em] ${primaryText}`}>
                Choose a Wi-Fi Network
              </h2>
              <p className={`mt-1 text-[11.5px] leading-relaxed ${mutedText}`}>
                Connect now for updates, or skip and set up Wi-Fi later.
              </p>
            </div>

            <div className="space-y-1.5">
              {WIFI_NETWORKS.map((net) => {
                const connected = profile.wifiNetwork === net.name;
                return (
                  <div key={net.name} className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (!net.secured) {
                          setProfile((p) => ({ ...p, wifiNetwork: net.name }));
                          setSelectedWifiDraft(null);
                        } else {
                          setSelectedWifiDraft(selectedWifiDraft === net.name ? null : net.name);
                          setWifiPassword('');
                        }
                      }}
                      className="w-full text-left cursor-pointer harmony-press"
                    >
                      <LiquidGlassSurface
                        config={config}
                        tier={connected ? 'regular' : 'ultra-thin'}
                        radiusOverride={16}
                        className={`px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                          connected ? 'ring-1 ring-[#34C759]' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Wifi className={`h-4 w-4 shrink-0 ${connected ? 'text-[#34C759]' : 'text-[#007AFF]'}`} />
                          <div className="min-w-0">
                            <p className={`text-[13px] font-semibold truncate ${primaryText}`}>
                              {net.name}
                            </p>
                            <p className={`text-[10.5px] ${mutedText}`}>
                              {connected ? 'Connected' : `${net.strength} signal`}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {net.secured && <Lock className={`h-3.5 w-3.5 ${mutedText}`} />}
                          {connected && <Check className="h-4 w-4 text-[#34C759]" />}
                        </div>
                      </LiquidGlassSurface>
                    </button>

                    {selectedWifiDraft === net.name && (
                      <div className="flex items-center gap-2 px-1">
                        <input
                          type="password"
                          value={wifiPassword}
                          onChange={(e) => setWifiPassword(e.target.value)}
                          placeholder="Network password"
                          className={`${fieldClasses} py-2`}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setProfile((p) => ({ ...p, wifiNetwork: net.name }));
                            setSelectedWifiDraft(null);
                            setWifiPassword('');
                          }}
                          className="rounded-xl bg-[#007AFF] text-white px-3.5 py-2 text-xs font-semibold shrink-0 cursor-pointer harmony-press"
                        >
                          Join
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 5: Mobile Network & SIM Configuration */}
        {step === 4 && (
          <div className="space-y-3">
            <div className="text-center">
              {renderStepIcon(<Signal className="h-5 w-5" />)}
              <h2 className={`text-[21px] font-bold tracking-[-0.03em] ${primaryText}`}>
                Cellular &amp; SIM
              </h2>
              <p className={`mt-1 text-[11.5px] leading-relaxed ${mutedText}`}>
                Configure SIM activation or continue with Wi-Fi only.
              </p>
            </div>

            <div className="space-y-2">
              {([
                { id: 'esim', title: 'Set Up eSIM', desc: 'Activate digital carrier plan instantly' },
                { id: 'physical', title: 'Physical SIM Card', desc: 'Use inserted nano-SIM line' },
                { id: 'none', title: 'Set Up Later (Wi-Fi Only)', desc: 'Skip cellular configuration for now' },
              ] as const).map((opt) => {
                const selected = profile.simMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setProfile((p) => ({ ...p, simMode: opt.id }))}
                    className="w-full text-left cursor-pointer harmony-press"
                  >
                    <LiquidGlassSurface
                      config={config}
                      tier={selected ? 'regular' : 'ultra-thin'}
                      radiusOverride={17}
                      className={`p-3.5 flex items-center justify-between gap-2 ${
                        selected ? 'ring-1 ring-[#007AFF]' : ''
                      }`}
                    >
                      <div>
                        <p className={`text-[13px] font-semibold ${primaryText}`}>{opt.title}</p>
                        <p className={`text-[11px] mt-0.5 ${mutedText}`}>{opt.desc}</p>
                      </div>
                      {selected && <Check className="h-4 w-4 text-[#007AFF] shrink-0" />}
                    </LiquidGlassSurface>
                  </button>
                );
              })}
            </div>

            {profile.simMode !== 'none' && (
              <LiquidGlassSurface config={config} tier="thin" radiusOverride={16} className="px-3.5 py-3 flex items-center justify-between">
                <span className={`text-[12.5px] font-medium ${primaryText}`}>Mobile Data</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={profile.mobileDataEnabled}
                  onClick={() => setProfile((p) => ({ ...p, mobileDataEnabled: !p.mobileDataEnabled }))}
                  className={`relative h-7 w-12 rounded-full p-0.5 transition-colors duration-250 cursor-pointer ${
                    profile.mobileDataEnabled ? 'bg-[#34C759]' : isDark ? 'bg-white/20' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`block h-6 w-6 rounded-full bg-white shadow transition-transform duration-250 ${
                      profile.mobileDataEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </LiquidGlassSurface>
            )}
          </div>
        )}

        {/* STEP 6: Date, Time & Basic System Preferences */}
        {step === 5 && (
          <div className="space-y-3">
            <div className="text-center">
              {renderStepIcon(<CalendarClock className="h-5 w-5" />)}
              <h2 className={`text-[21px] font-bold tracking-[-0.03em] ${primaryText}`}>
                Date, Time &amp; Feel
              </h2>
              <p className={`mt-1 text-[11.5px] leading-relaxed ${mutedText}`}>
                Adjust clock format, appearance, and animation style.
              </p>
            </div>

            <LiquidGlassSurface config={config} tier="thin" radiusOverride={18} className="divide-y divide-slate-500/15">
              <div className="px-3.5 py-3 flex items-center justify-between">
                <span className={`text-[12.5px] font-medium ${primaryText}`}>Set Automatically</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={profile.autoDateTime}
                  onClick={() => setProfile((p) => ({ ...p, autoDateTime: !p.autoDateTime }))}
                  className={`relative h-7 w-12 rounded-full p-0.5 transition-colors cursor-pointer ${
                    profile.autoDateTime ? 'bg-[#34C759]' : isDark ? 'bg-white/20' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`block h-6 w-6 rounded-full bg-white shadow transition-transform duration-250 ${
                      profile.autoDateTime ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
              <div className="px-3.5 py-3 flex items-center justify-between">
                <span className={`text-[12.5px] font-medium ${primaryText}`}>24-Hour Time</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={profile.use24Hour}
                  onClick={() => setProfile((p) => ({ ...p, use24Hour: !p.use24Hour }))}
                  className={`relative h-7 w-12 rounded-full p-0.5 transition-colors cursor-pointer ${
                    profile.use24Hour ? 'bg-[#34C759]' : isDark ? 'bg-white/20' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`block h-6 w-6 rounded-full bg-white shadow transition-transform duration-250 ${
                      profile.use24Hour ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </LiquidGlassSurface>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeConfig({ ...config, mode: 'light' })}
                className={`min-h-[42px] rounded-2xl border flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer harmony-press ${
                  !isDark
                    ? 'border-[#007AFF] bg-white text-slate-900 shadow-sm'
                    : 'border-white/15 bg-white/5 text-slate-300'
                }`}
              >
                <Sun className="h-4 w-4" />
                Light
              </button>
              <button
                type="button"
                onClick={() => onChangeConfig({ ...config, mode: 'dark' })}
                className={`min-h-[42px] rounded-2xl border flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer harmony-press ${
                  isDark
                    ? 'border-sky-400 bg-slate-900 text-white shadow-sm'
                    : 'border-slate-200 bg-white/60 text-slate-700'
                }`}
              >
                <Moon className="h-4 w-4" />
                Dark
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-900/8 dark:bg-white/10">
              {(['crisp', 'fluid', 'gentle'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onChangeMotionPreset(m)}
                  className={`py-2 rounded-xl text-[11.5px] font-semibold capitalize cursor-pointer harmony-press ${
                    motionPreset === m
                      ? isDark
                        ? 'bg-slate-950 text-white shadow'
                        : 'bg-white text-slate-900 shadow-sm'
                      : mutedText
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 7: Optional LUMINOUS Account or Local Guest Profile */}
        {step === 6 && (
          <div className="space-y-3">
            <div className="text-center">
              {renderStepIcon(<Sparkles className="h-5 w-5" />)}
              <h2 className={`text-[21px] font-bold tracking-[-0.03em] ${primaryText}`}>
                LUMINOUS Account
              </h2>
              <p className={`mt-1 text-[11.5px] leading-relaxed ${mutedText}`}>
                Completely optional. Create or sign in, or continue locally with a Guest Profile.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-slate-900/8 dark:bg-white/10">
              <button
                type="button"
                onClick={() => setAccountTab('create')}
                className={`py-2 rounded-xl text-xs font-semibold cursor-pointer harmony-press ${
                  accountTab === 'create'
                    ? isDark
                      ? 'bg-slate-950 text-white shadow'
                      : 'bg-white text-slate-900 shadow-sm'
                    : mutedText
                }`}
              >
                Create Account
              </button>
              <button
                type="button"
                onClick={() => setAccountTab('signin')}
                className={`py-2 rounded-xl text-xs font-semibold cursor-pointer harmony-press ${
                  accountTab === 'signin'
                    ? isDark
                      ? 'bg-slate-950 text-white shadow'
                      : 'bg-white text-slate-900 shadow-sm'
                    : mutedText
                }`}
              >
                Sign In
              </button>
            </div>

            <div className="space-y-2.5">
              <input
                type="email"
                value={profile.accountEmail}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    accountEmail: e.target.value,
                    accountMode: e.target.value.trim() ? 'account' : 'guest',
                  }))
                }
                placeholder="Email address (optional)"
                className={fieldClasses}
              />
              <input
                type="password"
                value={accountPassword}
                onChange={(e) => setAccountPassword(e.target.value)}
                placeholder={accountTab === 'create' ? 'Create password' : 'Password'}
                className={fieldClasses}
              />
            </div>

            <button
              type="button"
              onClick={handleSkip}
              className={`w-full py-2.5 rounded-2xl text-xs font-semibold cursor-pointer harmony-press border ${
                isDark
                  ? 'border-white/15 bg-white/6 text-slate-200 hover:bg-white/12'
                  : 'border-slate-300/70 bg-white/60 text-slate-700 hover:bg-white'
              }`}
            >
              Continue with Local Guest Profile
            </button>
          </div>
        )}

        {/* STEP 8: Final Setup Confirmation */}
        {step === 7 && (
          <div className="space-y-3.5">
            <div className="text-center">
              <div
                className="h-14 w-14 rounded-full flex items-center justify-center mx-auto mb-3 shadow-md"
                style={{
                  background: 'linear-gradient(180deg, #4ADE80 0%, #22C55E 100%)',
                  color: '#FFFFFF',
                }}
              >
                <Check className="h-7 w-7 stroke-[2.6]" />
              </div>
              <h2 className={`text-[22px] font-bold tracking-[-0.03em] ${primaryText}`}>
                You’re All Set
              </h2>
              <p className={`mt-1 text-[11.5px] leading-relaxed ${mutedText}`}>
                Your preferences are saved locally on this device. You can change them anytime in Settings.
              </p>
            </div>

            <LiquidGlassSurface
              config={config}
              tier="regular"
              radiusOverride={22}
              className="divide-y divide-slate-500/15 text-[12px]"
            >
              {[
                { label: 'Profile', value: profile.accountMode === 'account' && profile.accountEmail ? profile.accountEmail : displayName },
                { label: 'Language', value: profile.language },
                { label: 'Region', value: profile.region },
                { label: 'Wi-Fi', value: profile.wifiNetwork ?? 'Skipped' },
                { label: 'SIM', value: profile.simMode === 'none' ? 'Wi-Fi Only' : profile.simMode === 'esim' ? 'eSIM' : 'Physical SIM' },
                { label: 'Clock & Look', value: `${profile.use24Hour ? '24h' : '12h'} · ${isDark ? 'Dark' : 'Light'}` },
              ].map((row) => (
                <div key={row.label} className="px-4 py-2.5 flex items-center justify-between gap-2">
                  <span className={mutedText}>{row.label}</span>
                  <span className={`font-semibold truncate max-w-[175px] ${primaryText}`}>
                    {row.value}
                  </span>
                </div>
              ))}
            </LiquidGlassSurface>
          </div>
        )}
      </div>

      {/* Bottom Controls: Back + Continue / Enter LUMINOUS */}
      <div className="shrink-0 flex items-center gap-2 pt-2.5">
        {step > 0 && (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            className={`min-h-[44px] px-5 rounded-2xl text-[13px] font-semibold cursor-pointer harmony-press ${
              isDark ? 'bg-white/12 text-white' : 'bg-slate-900/10 text-slate-900'
            }`}
          >
            Back
          </button>
        )}
        <button
          type="button"
          onClick={step < TOTAL_STEPS - 1 ? goNext : handleFinishWithSave}
          className="min-h-[44px] flex-1 rounded-2xl bg-[#007AFF] text-white text-[13.5px] font-semibold cursor-pointer hover:brightness-105 harmony-press shadow-[0_8px_22px_-8px_rgba(0,122,255,0.6)]"
        >
          {step < TOTAL_STEPS - 1 ? 'Continue' : 'Get Started'}
        </button>
      </div>
    </div>
  );
}
