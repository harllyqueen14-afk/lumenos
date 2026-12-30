import { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Lock,
  Plus,
  RotateCw,
  ShieldCheck,
  Sparkles,
  SquareStack,
  Star,
  X,
} from 'lucide-react';
import { GlassConfig, WALLPAPER_PRESETS } from '../data/liquidData';

interface SafariPage {
  id: string;
  url: string;
  host: string;
  title: string;
  subtitle: string;
  body: string[];
  badge: string;
  gradient: string;
  category: string;
}

const CATALOG_PAGES: SafariPage[] = [
  {
    id: 'lumenos',
    url: 'https://lumenos.dev/design',
    host: 'lumenos.dev',
    title: 'Liquid Glass Design Language',
    subtitle: 'Translucent optical materials crafted for modern mobile surfaces',
    body: [
      'LUMENOS treats glass as a physical optical layer rather than a flat tinted box. Surfaces preserve the color and depth of the wallpaper underneath using measured blur radii, directional specular rims, and soft ambient elevation.',
      'Four material tiers—Ultra Thin, Thin, Regular, and Thick—establish hierarchy across ambient chips, smart widgets, overlays, and the floating dock while maintaining legible contrast in both Light and Dark themes.',
    ],
    badge: 'LG',
    gradient: 'from-sky-400 to-blue-600',
    category: 'Design',
  },
  {
    id: 'compose',
    url: 'https://developer.android.com/compose',
    host: 'developer.android.com',
    title: 'Jetpack Compose & RenderEffect',
    subtitle: 'Hardware-accelerated blur on Android 12+ with graceful fallbacks',
    body: [
      'On API 31 and above, LUMENOS uses RenderEffect hardware blur directly inside Compose graphics layers for crisp, 60–120 fps frosted transparency.',
      'For older devices running Android 8–11 (API 26–30), the theme engine transparently falls back to balanced multi-stop translucent glass tints so visual cohesion never degrades.',
    ],
    badge: 'JC',
    gradient: 'from-emerald-400 to-teal-600',
    category: 'Android',
  },
  {
    id: 'modules',
    url: 'https://lumenos.dev/architecture',
    host: 'lumenos.dev',
    title: '12 Modular Gradle Subprojects',
    subtitle: 'Clean separation between UI tokens, launcher, and platform bridges',
    body: [
      'Each capability lives in its own isolated Gradle module under /android: :core, :theme, :designsystem, :systemintegration, and independent feature modules for Launcher, Notifications, Control Center, Dynamic Island, Lock Screen, Settings, and Widgets.',
      'Every Android permission is categorized honestly into Tier A (standard APIs), Tier B (user-granted special access), and Tier C (privileged AOSP/ROM only).',
    ],
    badge: 'AR',
    gradient: 'from-indigo-400 to-violet-600',
    category: 'Architecture',
  },
  {
    id: 'kotlin',
    url: 'https://kotlinlang.org/docs',
    host: 'kotlinlang.org',
    title: 'Kotlin 2.0 & Coroutines',
    subtitle: 'Reactive StateFlow architecture with immutable UI contracts',
    body: [
      'All repositories stream updates via Kotlin Coroutines and StateFlow, keeping package discovery, notification updates, and timer ticks strictly off the main UI thread.',
      'Data models and theme palettes are marked @Immutable for minimal recomposition overhead inside Jetpack Compose.',
    ],
    badge: 'KT',
    gradient: 'from-fuchsia-500 to-purple-700',
    category: 'Language',
  },
  {
    id: 'motion',
    url: 'https://lumenos.dev/motion',
    host: 'lumenos.dev',
    title: 'LiquidMotion Spring Physics',
    subtitle: 'Crisp, Fluid, and Gentle profiles with Reduced Motion support',
    body: [
      'Instead of rigid fixed-duration eases, LUMENOS shades, Dynamic Island capsules, and modal sheets animate with calibrated spring physics that respond naturally to interruption.',
      'Users can switch between Crisp, Fluid, and Gentle motion profiles in Settings—or toggle Reduced Motion for instant accessible fades.',
    ],
    badge: 'LM',
    gradient: 'from-amber-400 to-orange-500',
    category: 'Motion',
  },
  {
    id: 'widgets',
    url: 'https://lumenos.dev/widgets',
    host: 'lumenos.dev',
    title: 'Smart Stack & AppWidgetHost',
    subtitle: 'Cycling Weather, Batteries, Up Next, and Focus right on Home',
    body: [
      'The Smart Stack combines multiple glanceable cards into one compact glass tile. Tap to cycle cleanly between Weather, device battery rings, calendar schedule, and a Deep Focus countdown timer.',
      'Under the hood, :feature:widgets integrates Android AppWidgetHost so standard third-party widgets can be bound safely without root access.',
    ],
    badge: 'WS',
    gradient: 'from-cyan-400 to-blue-500',
    category: 'Widgets',
  },
];

interface BrowserTab {
  id: string;
  history: (string | null)[]; // null === Start Page
  historyIndex: number;
}

interface SafariBrowserAppProps {
  config: GlassConfig;
  onClose: () => void;
}

export function SafariBrowserApp({ config, onClose }: SafariBrowserAppProps) {
  const [privateMode, setPrivateMode] = useState(false);
  const [tabs, setTabs] = useState<BrowserTab[]>([
    { id: 't1', history: [null], historyIndex: 0 },
    { id: 't2', history: ['lumenos'], historyIndex: 0 },
  ]);
  const [activeTabId, setActiveTabId] = useState('t1');
  const [showTabSwitcher, setShowTabSwitcher] = useState(false);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [readerMode, setReaderMode] = useState(false);
  const [addressDraft, setAddressDraft] = useState('');
  const [addressFocused, setAddressFocused] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>(['lumenos', 'compose', 'modules', 'kotlin']);
  const [reloading, setReloading] = useState(false);

  const isDark = config.mode === 'dark' || privateMode;
  const preset =
    WALLPAPER_PRESETS.find((w) => w.id === config.wallpaperId) ?? WALLPAPER_PRESETS[0];

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];
  const currentPageId = activeTab.history[activeTab.historyIndex];
  const currentPage = useMemo(
    () => (currentPageId ? CATALOG_PAGES.find((p) => p.id === currentPageId) ?? null : null),
    [currentPageId]
  );

  const canGoBack = activeTab.historyIndex > 0;
  const canGoForward = activeTab.historyIndex < activeTab.history.length - 1;
  const isBookmarked = currentPage ? bookmarks.includes(currentPage.id) : false;

  const navigateTo = (pageId: string | null) => {
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTab.id) return tab;
        const sliced = tab.history.slice(0, tab.historyIndex + 1);
        sliced.push(pageId);
        return { ...tab, history: sliced, historyIndex: sliced.length - 1 };
      })
    );
    setAddressFocused(false);
    setShowBookmarks(false);
    setReaderMode(false);
    const page = pageId ? CATALOG_PAGES.find((p) => p.id === pageId) : null;
    setAddressDraft(page ? page.host : '');
  };

  const handleBack = () => {
    if (!canGoBack) return;
    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === activeTab.id ? { ...tab, historyIndex: tab.historyIndex - 1 } : tab
      )
    );
  };

  const handleForward = () => {
    if (!canGoForward) return;
    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === activeTab.id ? { ...tab, historyIndex: tab.historyIndex + 1 } : tab
      )
    );
  };

  const handleSubmitAddress = () => {
    const q = addressDraft.trim().toLowerCase();
    if (!q) {
      navigateTo(null);
      return;
    }
    const match = CATALOG_PAGES.find(
      (p) =>
        p.host.includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
    if (match) {
      navigateTo(match.id);
    } else {
      navigateTo('lumenos');
    }
  };

  const handleNewTab = () => {
    const id = `t-${Date.now()}`;
    setTabs((prev) => [...prev, { id, history: [null], historyIndex: 0 }]);
    setActiveTabId(id);
    setShowTabSwitcher(false);
    setAddressDraft('');
  };

  const handleCloseTab = (id: string) => {
    setTabs((prev) => {
      if (prev.length <= 1) {
        setActiveTabId('t-reset');
        return [{ id: 't-reset', history: [null], historyIndex: 0 }];
      }
      const next = prev.filter((t) => t.id !== id);
      if (activeTabId === id) {
        setActiveTabId(next[next.length - 1].id);
      }
      return next;
    });
  };

  const toggleBookmark = () => {
    if (!currentPage) return;
    setBookmarks((prev) =>
      prev.includes(currentPage.id)
        ? prev.filter((id) => id !== currentPage.id)
        : [...prev, currentPage.id]
    );
  };

  const triggerReload = () => {
    setReloading(true);
    window.setTimeout(() => setReloading(false), 450);
  };

  /* ---------------- Tab Switcher View ---------------- */
  if (showTabSwitcher) {
    return (
      <div
        className={`absolute inset-0 z-30 flex flex-col pt-4 pb-5 px-4 harmony-drawer-enter ${
          privateMode
            ? 'bg-[#121216] text-white'
            : isDark
              ? 'bg-[#0B0C10] text-white'
              : 'bg-[#E9EDF3] text-slate-900'
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={() => setPrivateMode((v) => !v)}
            className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
              privateMode
                ? 'bg-violet-500 text-white'
                : isDark
                  ? 'bg-white/10 text-slate-200'
                  : 'bg-white text-slate-800 shadow-sm'
            }`}
          >
            {privateMode ? 'Private' : `${tabs.length} Tabs`}
          </button>
          <span className="text-xs font-semibold opacity-75">Tab Groups</span>
          <button
            type="button"
            onClick={() => setShowTabSwitcher(false)}
            className="text-xs font-semibold text-[#007AFF] cursor-pointer px-2 py-1"
          >
            Done
          </button>
        </div>

        <div className="flex-1 overflow-y-auto harmony-scroll grid grid-cols-2 gap-3 content-start pt-1">
          {tabs.map((tab, idx) => {
            const pId = tab.history[tab.historyIndex];
            const pg = pId ? CATALOG_PAGES.find((c) => c.id === pId) : null;
            const selected = tab.id === activeTab.id;
            return (
              <div
                key={tab.id}
                onClick={() => {
                  setActiveTabId(tab.id);
                  setShowTabSwitcher(false);
                }}
                style={{ animationDelay: `${Math.min(idx * 40, 180)}ms` }}
                className={`relative rounded-[20px] overflow-hidden border-2 cursor-pointer harmony-icon-stagger harmony-press ${
                  selected
                    ? 'border-[#007AFF]'
                    : isDark
                      ? 'border-white/10'
                      : 'border-white'
                } ${isDark ? 'bg-[#1C1C1E]' : 'bg-white shadow-sm'}`}
              >
                <button
                  type="button"
                  aria-label="Close tab"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCloseTab(tab.id);
                  }}
                  className="absolute top-2 right-2 z-10 h-6 w-6 rounded-full bg-black/55 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
                <div className="h-[136px] p-3 flex flex-col justify-between">
                  {pg ? (
                    <>
                      <div
                        className={`h-9 w-9 rounded-xl bg-gradient-to-br ${pg.gradient} text-white text-xs font-bold flex items-center justify-center`}
                      >
                        {pg.badge}
                      </div>
                      <div>
                        <p className="text-[11px] font-bold leading-snug line-clamp-2">{pg.title}</p>
                        <p className="text-[10px] opacity-55 truncate mt-0.5">{pg.host}</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5 opacity-45" />
                      <p className="text-[11px] font-semibold opacity-65">Start Page</p>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-3 flex items-center justify-between">
          <button
            type="button"
            onClick={handleNewTab}
            aria-label="New tab"
            className={`h-10 w-10 rounded-full flex items-center justify-center cursor-pointer ${
              isDark ? 'bg-white/15 text-white' : 'bg-white text-slate-900 shadow-sm'
            }`}
          >
            <Plus className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold opacity-70 cursor-pointer px-3 py-1.5"
          >
            Exit Safari
          </button>
        </div>
      </div>
    );
  }

  /* ---------------- Main Safari Viewport ---------------- */
  return (
    <div
      className={`absolute inset-0 z-30 flex flex-col overflow-hidden ${
        privateMode
          ? 'bg-[#111015] text-white'
          : isDark
            ? 'bg-[#090B10] text-white'
            : 'bg-[#F5F7FB] text-slate-900'
      }`}
    >
      {/* Subtle Start Page Ambient Backdrop */}
      {!currentPage && !privateMode && (
        <img
          src={preset.imageUrl}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className={`absolute inset-0 h-full w-full object-cover pointer-events-none ${
            isDark ? 'opacity-30 blur-xl scale-110' : 'opacity-35 blur-xl scale-110'
          }`}
        />
      )}

      {/* Top Safe Header */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-3 pb-2 shrink-0">
        <button
          type="button"
          onClick={onClose}
          className={`inline-flex items-center gap-0.5 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md cursor-pointer ${
            isDark ? 'bg-white/12 text-white' : 'bg-white/75 text-slate-900 shadow-xs'
          }`}
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Home
        </button>
        {privateMode && (
          <span className="text-[11px] font-semibold text-violet-300">Private Browsing</span>
        )}
        <button
          type="button"
          onClick={() => setReaderMode((v) => !v)}
          disabled={!currentPage}
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md cursor-pointer transition-opacity ${
            !currentPage
              ? 'opacity-0 pointer-events-none'
              : readerMode
                ? 'bg-[#007AFF] text-white'
                : isDark
                  ? 'bg-white/12 text-white'
                  : 'bg-white/75 text-slate-900'
          }`}
        >
          {readerMode ? 'Exit Reader' : 'Reader'}
        </button>
      </div>

      {/* Scrollable Page Content */}
      <div
        className={`relative z-10 flex-1 overflow-y-auto harmony-scroll px-4 pb-3 transition-opacity duration-300 ${
          reloading ? 'opacity-45' : 'opacity-100'
        }`}
      >
        {!currentPage ? (
          /* Authentic iOS Safari Start Page */
          <div key={`start-${privateMode}`} className="pt-2 space-y-5 harmony-card-swap">
            <h2 className="text-[28px] font-bold tracking-[-0.03em]">
              {privateMode ? 'Private' : 'Favorites'}
            </h2>

            <div className="grid grid-cols-4 gap-x-2.5 gap-y-4">
              {CATALOG_PAGES.slice(0, 6).map((site, idx) => (
                <button
                  key={site.id}
                  type="button"
                  onClick={() => navigateTo(site.id)}
                  className="flex flex-col items-center gap-1.5 cursor-pointer group harmony-icon-stagger"
                  style={{ animationDelay: `${idx * 28}ms` }}
                >
                  <div
                    className={`h-[56px] w-[56px] rounded-[15px] bg-gradient-to-br ${site.gradient} text-white font-bold text-sm flex items-center justify-center shadow-md harmony-icon-press`}
                  >
                    {site.badge}
                  </div>
                  <span className="text-[11px] font-medium truncate max-w-[66px] opacity-90">
                    {site.category}
                  </span>
                </button>
              ))}
            </div>

            {/* Privacy Report Card */}
            <div
              className={`rounded-[20px] p-4 backdrop-blur-xl border ${
                isDark
                  ? 'bg-white/10 border-white/12'
                  : 'bg-white/78 border-white shadow-sm'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-sky-500/20 text-sky-500 flex items-center justify-center shrink-0">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold">Privacy Report</p>
                  <p className="text-[11px] opacity-70">
                    14 trackers prevented across your last 7 days.
                  </p>
                </div>
              </div>
            </div>

            {/* Reading List */}
            <div>
              <p className="text-sm font-bold mb-2.5">Reading List</p>
              <div className="space-y-2">
                {CATALOG_PAGES.slice(0, 2).map((site) => (
                  <button
                    key={site.id}
                    type="button"
                    onClick={() => navigateTo(site.id)}
                    className={`w-full rounded-[18px] p-3 flex items-center gap-3 text-left cursor-pointer backdrop-blur-xl border ${
                      isDark
                        ? 'bg-white/10 border-white/12'
                        : 'bg-white/80 border-white shadow-sm'
                    }`}
                  >
                    <div
                      className={`h-11 w-11 rounded-xl bg-gradient-to-br ${site.gradient} text-white font-bold text-xs flex items-center justify-center shrink-0`}
                    >
                      {site.badge}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{site.title}</p>
                      <p className="text-[11px] opacity-60 truncate">{site.host}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Loaded Web Page / Reader View */
          <article
            key={`${currentPage.id}-${readerMode ? 'reader' : 'web'}`}
            className={`mt-1 rounded-[24px] p-5 border harmony-card-swap ${
              readerMode
                ? isDark
                  ? 'bg-[#1A1A1E] border-white/10 font-serif'
                  : 'bg-[#FBF7EF] border-amber-200/60 text-[#2C2520] font-serif'
                : isDark
                  ? 'bg-[#151821] border-white/10'
                  : 'bg-white border-slate-200/80 shadow-sm'
            }`}
          >
            {!readerMode && (
              <div
                className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${currentPage.gradient} text-white font-bold text-sm flex items-center justify-center mb-4 shadow-md`}
              >
                {currentPage.badge}
              </div>
            )}
            <p className="text-[11px] font-mono opacity-60">{currentPage.host}</p>
            <h1 className="text-[22px] leading-tight font-bold tracking-[-0.02em] mt-1.5">
              {currentPage.title}
            </h1>
            <p className="text-xs opacity-75 mt-2 leading-relaxed">{currentPage.subtitle}</p>
            <div className="h-px bg-current opacity-10 my-4" />
            <div className={`space-y-3.5 ${readerMode ? 'text-[15px]' : 'text-[13px]'} leading-relaxed opacity-90`}>
              {currentPage.body.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
            <div className="mt-5 pt-4 border-t border-current/10 flex flex-wrap gap-2">
              {CATALOG_PAGES.filter((p) => p.id !== currentPage.id)
                .slice(0, 3)
                .map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => navigateTo(rel.id)}
                    className="rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-300 px-3 py-1.5 text-[11px] font-semibold cursor-pointer"
                  >
                    {rel.category}
                  </button>
                ))}
            </div>
          </article>
        )}
      </div>

      {/* Bookmarks Sheet */}
      {showBookmarks && (
        <div
          className={`absolute inset-x-0 bottom-0 z-20 rounded-t-[28px] border-t p-4 pb-6 max-h-[65%] overflow-y-auto harmony-scroll backdrop-blur-2xl harmony-sheet-up ${
            isDark
              ? 'bg-[#181A22]/95 border-white/15 text-white'
              : 'bg-white/95 border-slate-200 text-slate-900 shadow-2xl'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-bold">Bookmarks</span>
            <button
              type="button"
              onClick={() => setShowBookmarks(false)}
              className="text-xs font-semibold text-[#007AFF] cursor-pointer"
            >
              Done
            </button>
          </div>
          <div className="space-y-2">
            {bookmarks.map((id) => {
              const site = CATALOG_PAGES.find((p) => p.id === id);
              if (!site) return null;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigateTo(site.id)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left cursor-pointer ${
                    isDark ? 'hover:bg-white/10' : 'hover:bg-slate-100'
                  }`}
                >
                  <div
                    className={`h-8 w-8 rounded-lg bg-gradient-to-br ${site.gradient} text-white text-[10px] font-bold flex items-center justify-center shrink-0`}
                  >
                    {site.badge}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{site.title}</p>
                    <p className="text-[10px] opacity-55 truncate">{site.host}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Authentic Floating iOS Safari Bottom Glass Capsule + Toolbar */}
      <div
        className={`relative z-10 px-4 pt-2 pb-4 backdrop-blur-2xl border-t ${
          privateMode
            ? 'bg-[#181620]/85 border-white/10'
            : isDark
              ? 'bg-[#0F1219]/82 border-white/10'
              : 'bg-white/78 border-slate-200/70'
        }`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmitAddress();
          }}
          className={`flex items-center gap-2 rounded-full border px-3.5 py-2 mb-2.5 transition-all ${
            addressFocused
              ? 'ring-2 ring-[#007AFF]/40 border-[#007AFF]'
              : isDark
                ? 'bg-[#22252F]/90 border-white/12'
                : 'bg-white border-slate-200/90 shadow-sm'
          }`}
        >
          <span className="text-[11px] font-semibold opacity-65 shrink-0">AA</span>
          <div className="flex-1 flex items-center justify-center gap-1 min-w-0">
            {!addressFocused && currentPage && (
              <Lock className="h-3 w-3 opacity-55 shrink-0" />
            )}
            <input
              type="text"
              value={addressFocused ? addressDraft : currentPage ? currentPage.host : ''}
              onFocus={() => {
                setAddressFocused(true);
                setAddressDraft(currentPage ? currentPage.host : '');
              }}
              onBlur={() => setAddressFocused(false)}
              onChange={(e) => setAddressDraft(e.target.value)}
              placeholder="Search or enter website"
              className={`w-full bg-transparent text-xs outline-none ${
                addressFocused ? 'text-left' : 'text-center font-medium'
              }`}
            />
          </div>
          <button
            type="button"
            aria-label="Reload page"
            onClick={triggerReload}
            className="cursor-pointer opacity-65 hover:opacity-100 shrink-0"
          >
            <RotateCw className={`h-3.5 w-3.5 ${reloading ? 'animate-spin' : ''}`} />
          </button>
        </form>

        {/* Bottom 5-Action Navigation Row */}
        <div className="flex items-center justify-around text-[#007AFF]">
          <button
            type="button"
            aria-label="Back"
            disabled={!canGoBack}
            onClick={handleBack}
            className={`p-1.5 cursor-pointer ${!canGoBack ? 'opacity-30' : ''}`}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Forward"
            disabled={!canGoForward}
            onClick={handleForward}
            className={`p-1.5 cursor-pointer ${!canGoForward ? 'opacity-30' : ''}`}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
            onClick={toggleBookmark}
            className="p-1.5 cursor-pointer"
          >
            {isBookmarked ? (
              <Star className="h-[18px] w-[18px] fill-[#007AFF]" />
            ) : (
              <Bookmark className="h-[18px] w-[18px]" />
            )}
          </button>
          <button
            type="button"
            aria-label="Open bookmarks"
            onClick={() => setShowBookmarks((v) => !v)}
            className="p-1.5 cursor-pointer"
          >
            <BookOpen className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            aria-label="Show tabs"
            onClick={() => setShowTabSwitcher(true)}
            className="relative p-1.5 cursor-pointer"
          >
            <SquareStack className="h-[18px] w-[18px]" />
            <span className="absolute -top-0.5 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#007AFF] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
              {tabs.length}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
