import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Image as ImageIcon,
  Info,
  Search,
  Share,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { GlassConfig, WALLPAPER_PRESETS } from '../data/liquidData';

type GalleryTab = 'library' | 'foryou' | 'albums' | 'search';
type ZoomMode = 'all' | 'months' | 'years';

interface PhotoItem {
  id: string;
  title: string;
  location: string;
  date: string;
  month: string;
  year: string;
  album: 'Wallpapers' | 'Favorites' | 'Recents' | 'Architecture';
  imageUrl: string;
  objectPos: string;
  lens: string;
  filterCss: string;
}

const INITIAL_PHOTOS: PhotoItem[] = [
  {
    id: 'p1',
    title: 'Aurora Silk',
    location: 'Reykjavík, Iceland',
    date: 'Dec 30 · 09:41 AM',
    month: 'December 2026',
    year: '2026',
    album: 'Wallpapers',
    imageUrl: WALLPAPER_PRESETS[0].imageUrl,
    objectPos: 'center',
    lens: '24 mm · ƒ/1.8 · 1/120 s · ISO 64',
    filterCss: 'none',
  },
  {
    id: 'p2',
    title: 'Smoked Obsidian',
    location: 'Tokyo, Japan',
    date: 'Dec 29 · 08:12 PM',
    month: 'December 2026',
    year: '2026',
    album: 'Wallpapers',
    imageUrl: WALLPAPER_PRESETS[1].imageUrl,
    objectPos: 'center',
    lens: '28 mm · ƒ/1.6 · 1/60 s · ISO 200',
    filterCss: 'none',
  },
  {
    id: 'p3',
    title: 'Botanical Mist',
    location: 'Kyoto, Japan',
    date: 'Dec 27 · 07:18 AM',
    month: 'December 2026',
    year: '2026',
    album: 'Wallpapers',
    imageUrl: WALLPAPER_PRESETS[2].imageUrl,
    objectPos: 'center',
    lens: '35 mm · ƒ/2.0 · 1/250 s · ISO 50',
    filterCss: 'none',
  },
  {
    id: 'p4',
    title: 'Glacier Crest',
    location: 'Reykjavík, Iceland',
    date: 'Dec 24 · 02:30 PM',
    month: 'December 2026',
    year: '2026',
    album: 'Architecture',
    imageUrl: WALLPAPER_PRESETS[0].imageUrl,
    objectPos: 'top right',
    lens: '48 mm · ƒ/1.8 · 1/400 s · ISO 80',
    filterCss: 'saturate(1.22) contrast(1.06)',
  },
  {
    id: 'p5',
    title: 'Evening Slate',
    location: 'Zurich, Switzerland',
    date: 'Nov 19 · 06:04 PM',
    month: 'November 2026',
    year: '2026',
    album: 'Architecture',
    imageUrl: WALLPAPER_PRESETS[1].imageUrl,
    objectPos: 'bottom left',
    lens: '24 mm · ƒ/1.8 · 1/90 s · ISO 125',
    filterCss: 'contrast(1.12) brightness(1.05)',
  },
  {
    id: 'p6',
    title: 'Morning Canopy',
    location: 'Portland, OR',
    date: 'Nov 11 · 08:45 AM',
    month: 'November 2026',
    year: '2026',
    album: 'Recents',
    imageUrl: WALLPAPER_PRESETS[2].imageUrl,
    objectPos: 'top left',
    lens: '77 mm · ƒ/2.8 · 1/320 s · ISO 64',
    filterCss: 'hue-rotate(-8deg) saturate(1.15)',
  },
  {
    id: 'p7',
    title: 'Frost Prism',
    location: 'Oslo, Norway',
    date: 'Oct 08 · 04:22 PM',
    month: 'October 2026',
    year: '2026',
    album: 'Recents',
    imageUrl: WALLPAPER_PRESETS[0].imageUrl,
    objectPos: 'bottom center',
    lens: '24 mm · ƒ/1.8 · 1/180 s · ISO 50',
    filterCss: 'brightness(0.95) contrast(1.15)',
  },
  {
    id: 'p8',
    title: 'Midnight Glass',
    location: 'Seoul, South Korea',
    date: 'Oct 02 · 11:08 PM',
    month: 'October 2026',
    year: '2026',
    album: 'Recents',
    imageUrl: WALLPAPER_PRESETS[1].imageUrl,
    objectPos: 'top center',
    lens: '13 mm · ƒ/2.2 · 1/40 s · ISO 320',
    filterCss: 'hue-rotate(12deg) saturate(1.2)',
  },
  {
    id: 'p9',
    title: 'Seafoam Study',
    location: 'Big Sur, CA',
    date: 'Sep 16 · 05:14 PM',
    month: 'September 2026',
    year: '2026',
    album: 'Recents',
    imageUrl: WALLPAPER_PRESETS[2].imageUrl,
    objectPos: 'bottom right',
    lens: '24 mm · ƒ/1.8 · 1/500 s · ISO 50',
    filterCss: 'sepia(0.18) saturate(1.25)',
  },
];

interface IosPhotosAppProps {
  config: GlassConfig;
  onClose: () => void;
}

export function IosPhotosApp({ config, onClose }: IosPhotosAppProps) {
  const isDark = config.mode === 'dark';
  const [photos, setPhotos] = useState<PhotoItem[]>(INITIAL_PHOTOS);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('lumenos_photo_favs_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore storage access issues
    }
    return ['p1', 'p3'];
  });
  const [activeTab, setActiveTab] = useState<GalleryTab>('library');
  const [zoomMode, setZoomMode] = useState<ZoomMode>('all');
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [albumFilter, setAlbumFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [editBrightness, setEditBrightness] = useState(100);
  const [editContrast, setEditContrast] = useState(100);
  const [editPreset, setEditPreset] = useState<'Original' | 'Vivid' | 'Mono' | 'Warm'>('Original');
  const [shareToast, setShareToast] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem('lumenos_photo_favs_v1', JSON.stringify(favorites));
    } catch {
      // Ignore storage access issues
    }
  }, [favorites]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const visiblePhotos = useMemo(() => {
    let list = photos;
    if (albumFilter === 'Favorites') {
      list = list.filter((p) => favorites.includes(p.id));
    } else if (albumFilter && albumFilter !== 'Recents') {
      list = list.filter((p) => p.album === albumFilter);
    }
    if (activeTab === 'search' && searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.month.toLowerCase().includes(q)
      );
    }
    return list;
  }, [photos, favorites, albumFilter, activeTab, searchQuery]);

  const viewerPhoto = viewerIndex !== null ? visiblePhotos[viewerIndex] ?? null : null;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const deleteSelected = () => {
    setPhotos((prev) => prev.filter((p) => !selectedIds.includes(p.id)));
    setSelectedIds([]);
    setSelectMode(false);
  };

  const editorFilter = useMemo(() => {
    const base = `brightness(${editBrightness}%) contrast(${editContrast}%)`;
    if (editPreset === 'Vivid') return `${base} saturate(1.4)`;
    if (editPreset === 'Mono') return `${base} grayscale(1)`;
    if (editPreset === 'Warm') return `${base} sepia(0.28) saturate(1.15)`;
    return base;
  }, [editBrightness, editContrast, editPreset]);

  const openViewer = (idx: number) => {
    setViewerIndex(idx);
    setShowInfo(false);
    setShowEditor(false);
    setEditBrightness(100);
    setEditContrast(100);
    setEditPreset('Original');
  };

  /* ---------------- Full-Screen Authentic iOS Photo Viewer ---------------- */
  if (viewerPhoto && viewerIndex !== null) {
    const isFav = favorites.includes(viewerPhoto.id);
    return (
      <div className="absolute inset-0 z-40 flex flex-col bg-black text-white harmony-photo-enter">
        {/* Top Metadata Bar */}
        <div className="flex items-center justify-between px-4 pt-3.5 pb-2 bg-gradient-to-b from-black/75 to-transparent">
          <button
            type="button"
            onClick={() => setViewerIndex(null)}
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-white cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </button>
          <div className="text-center">
            <p className="text-xs font-semibold">{viewerPhoto.location}</p>
            <p className="text-[10px] opacity-65 tabular-nums">{viewerPhoto.date}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowEditor(false);
              setShowInfo((v) => !v);
            }}
            className={`text-xs font-semibold px-2 py-1 rounded-full cursor-pointer ${
              showInfo ? 'bg-white text-black' : 'text-white'
            }`}
          >
            {showInfo ? 'Done' : 'Info'}
          </button>
        </div>

        {/* Edge-to-Edge Photo Stage */}
        <div className="relative flex-1 flex items-center justify-center overflow-hidden min-h-0">
          <img
            src={viewerPhoto.imageUrl}
            alt={viewerPhoto.title}
            referrerPolicy="no-referrer"
            className="max-h-full max-w-full object-contain transition-all duration-200"
            style={{
              filter:
                showEditor || editPreset !== 'Original' || editBrightness !== 100 || editContrast !== 100
                  ? editorFilter
                  : viewerPhoto.filterCss,
            }}
          />

          {viewerIndex > 0 && (
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => openViewer(viewerIndex - 1)}
              className="absolute left-2 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/45 backdrop-blur-md text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          {viewerIndex < visiblePhotos.length - 1 && (
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => openViewer(viewerIndex + 1)}
              className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/45 backdrop-blur-md text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}

          {shareToast && (
            <div className="absolute bottom-4 rounded-full bg-white/90 text-slate-900 px-4 py-1.5 text-xs font-semibold shadow-lg">
              Ready to share
            </div>
          )}
        </div>

        {/* EXIF Info Drawer */}
        {showInfo && (
          <div className="bg-[#1C1C1E] border-t border-white/10 px-5 py-4 space-y-1.5 harmony-sheet-up">
            <p className="text-sm font-semibold">{viewerPhoto.title}</p>
            <p className="text-xs opacity-70">{viewerPhoto.location}</p>
            <p className="text-[11px] font-mono opacity-60 tabular-nums pt-1">
              {viewerPhoto.lens}
            </p>
          </div>
        )}

        {/* Inline Photo Adjust Editor */}
        {showEditor && (
          <div className="bg-[#1C1C1E] border-t border-white/10 px-5 py-3.5 space-y-3 harmony-sheet-up">
            <div className="flex items-center justify-between gap-2">
              {(['Original', 'Vivid', 'Mono', 'Warm'] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setEditPreset(preset)}
                  className={`flex-1 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    editPreset === preset ? 'bg-[#FFD60A] text-black' : 'bg-white/10 text-white'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <div className="space-y-1.5 text-[11px]">
              <div className="flex justify-between opacity-75">
                <span>Exposure</span>
                <span className="font-mono tabular-nums">{editBrightness}%</span>
              </div>
              <input
                type="range"
                min={60}
                max={140}
                value={editBrightness}
                onChange={(e) => setEditBrightness(Number(e.target.value))}
                className="liquid-range w-full"
              />
              <div className="flex justify-between opacity-75 pt-1">
                <span>Contrast</span>
                <span className="font-mono tabular-nums">{editContrast}%</span>
              </div>
              <input
                type="range"
                min={60}
                max={150}
                value={editContrast}
                onChange={(e) => setEditContrast(Number(e.target.value))}
                className="liquid-range w-full"
              />
            </div>
          </div>
        )}

        {/* Bottom Authentic iOS Viewer Bar */}
        <div className="px-6 pt-3 pb-5 flex items-center justify-between bg-black/90 border-t border-white/10">
          <button
            type="button"
            aria-label="Share photo"
            onClick={() => {
              setShareToast(true);
              window.setTimeout(() => setShareToast(false), 1400);
            }}
            className="cursor-pointer opacity-90 hover:opacity-100"
          >
            <Share className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label={isFav ? 'Unfavorite' : 'Favorite'}
            onClick={() => toggleFavorite(viewerPhoto.id)}
            className="cursor-pointer active:scale-90 transition-transform"
          >
            <Heart
              className={`h-5 w-5 ${isFav ? 'fill-[#FF3B30] text-[#FF3B30]' : 'text-white'}`}
            />
          </button>
          <button
            type="button"
            aria-label="Photo info"
            onClick={() => {
              setShowEditor(false);
              setShowInfo((v) => !v);
            }}
            className={`cursor-pointer ${showInfo ? 'text-[#0A84FF]' : 'text-white'}`}
          >
            <Info className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Edit photo"
            onClick={() => {
              setShowInfo(false);
              setShowEditor((v) => !v);
            }}
            className={`cursor-pointer ${showEditor ? 'text-[#FFD60A]' : 'text-white'}`}
          >
            <SlidersHorizontal className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Delete photo"
            onClick={() => {
              setPhotos((prev) => prev.filter((p) => p.id !== viewerPhoto.id));
              setViewerIndex(null);
            }}
            className="cursor-pointer text-white hover:text-[#FF453A]"
          >
            <Trash2 className="h-5 w-5" />
          </button>
        </div>
      </div>
    );
  }

  /* ---------------- Main iOS Photos Interface ---------------- */
  return (
    <div
      className={`absolute inset-0 z-30 flex flex-col ${
        isDark ? 'bg-black text-white' : 'bg-white text-slate-900'
      }`}
    >
      {/* Header */}
      <div className="px-4 pt-3.5 pb-2.5 shrink-0">
        <div className="flex items-center justify-between">
          {albumFilter ? (
            <button
              type="button"
              onClick={() => setAlbumFilter(null)}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#007AFF] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              Albums
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#007AFF] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              Home
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setSelectMode((v) => !v);
              setSelectedIds([]);
            }}
            className="text-xs font-semibold text-[#007AFF] cursor-pointer px-2 py-1"
          >
            {selectMode ? 'Cancel' : 'Select'}
          </button>
        </div>

        <div className="flex items-baseline justify-between mt-1">
          <h2 className="text-[28px] leading-tight font-bold tracking-[-0.03em]">
            {albumFilter
              ? albumFilter
              : activeTab === 'library'
                ? 'Photos'
                : activeTab === 'foryou'
                  ? 'For You'
                  : activeTab === 'albums'
                    ? 'Albums'
                    : 'Search'}
          </h2>
          <span className="text-xs opacity-55 tabular-nums">
            {visiblePhotos.length} items
          </span>
        </div>

        {activeTab === 'search' && (
          <div
            className={`mt-2.5 flex items-center gap-2 rounded-xl px-3 py-2 ${
              isDark ? 'bg-[#1C1C1E]' : 'bg-[#F2F2F7]'
            }`}
          >
            <Search className="h-3.5 w-3.5 opacity-55 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search place, title, or month…"
              className="flex-1 bg-transparent text-xs outline-none"
            />
          </div>
        )}
      </div>

      {/* Content Area */}
      <div
        key={`${activeTab}-${albumFilter ?? 'all'}-${zoomMode}`}
        className="flex-1 overflow-y-auto harmony-scroll min-h-0 harmony-card-swap"
      >
        {(activeTab === 'library' || activeTab === 'search' || albumFilter) && (
          <div className="pb-16">
            {zoomMode === 'years' && activeTab === 'library' && !albumFilter ? (
              <div className="px-4 pt-1">
                <button
                  type="button"
                  onClick={() => setZoomMode('all')}
                  className="relative w-full aspect-[4/3] rounded-[22px] overflow-hidden text-left cursor-pointer shadow-md"
                >
                  <img
                    src={photos[0]?.imageUrl}
                    alt="2026 Highlight"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20 p-4 flex flex-col justify-end text-white">
                    <span className="text-3xl font-bold tracking-[-0.03em]">2026</span>
                    <span className="text-xs opacity-85">{photos.length} memories</span>
                  </div>
                </button>
              </div>
            ) : zoomMode === 'months' && activeTab === 'library' && !albumFilter ? (
              <div className="px-4 pt-1 space-y-3">
                {['December 2026', 'November 2026', 'October 2026'].map((m) => {
                  const group = photos.filter((p) => p.month === m);
                  if (!group.length) return null;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setZoomMode('all')}
                      className="relative w-full aspect-[16/10] rounded-[20px] overflow-hidden text-left cursor-pointer shadow-sm"
                    >
                      <img
                        src={group[0].imageUrl}
                        alt={m}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                        style={{ objectPosition: group[0].objectPos }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent p-3.5 flex flex-col justify-end text-white">
                        <span className="text-base font-bold">{m}</span>
                        <span className="text-[11px] opacity-80">{group.length} photos</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              /* Signature Edge-to-Edge 3-Column iOS Photo Grid */
              <div className="grid grid-cols-3 gap-[2px]">
                {visiblePhotos.map((photo, idx) => {
                  const isFav = favorites.includes(photo.id);
                  const isSelected = selectedIds.includes(photo.id);
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() =>
                        selectMode ? toggleSelect(photo.id) : openViewer(idx)
                      }
                      className="relative aspect-square overflow-hidden bg-slate-200 dark:bg-zinc-900 cursor-pointer"
                    >
                      <img
                        src={photo.imageUrl}
                        alt={photo.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-opacity"
                        style={{
                          objectPosition: photo.objectPos,
                          filter: photo.filterCss,
                          opacity: isSelected ? 0.72 : 1,
                        }}
                      />
                      {isFav && !selectMode && (
                        <Heart className="absolute bottom-1.5 left-1.5 h-3 w-3 fill-white text-white drop-shadow" />
                      )}
                      {selectMode && (
                        <span
                          className={`absolute bottom-1.5 right-1.5 h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                            isSelected
                              ? 'bg-[#007AFF] border-white text-white'
                              : 'bg-black/25 border-white/80'
                          }`}
                        >
                          {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Floating Years / Months / All Pill */}
            {activeTab === 'library' && !albumFilter && !selectMode && (
              <div className="sticky bottom-3 mt-4 flex justify-center pointer-events-none">
                <div
                  className={`pointer-events-auto inline-flex items-center p-1 rounded-full backdrop-blur-xl border ${
                    isDark
                      ? 'bg-[#1C1C1E]/85 border-white/15'
                      : 'bg-white/85 border-slate-200/80 shadow-md'
                  }`}
                >
                  {([
                    { id: 'years', label: 'Years' },
                    { id: 'months', label: 'Months' },
                    { id: 'all', label: 'All' },
                  ] as const).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setZoomMode(item.id)}
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                        zoomMode === item.id
                          ? isDark
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-900 text-white'
                          : 'opacity-70'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'foryou' && !albumFilter && (
          <div className="px-4 pb-6 space-y-4">
            <button
              type="button"
              onClick={() => openViewer(0)}
              className="relative w-full aspect-[4/5] rounded-[24px] overflow-hidden text-left cursor-pointer shadow-lg"
            >
              <img
                src={photos[0]?.imageUrl}
                alt="Featured memory"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/10 p-5 flex flex-col justify-end text-white">
                <span className="text-[11px] font-semibold uppercase tracking-wider opacity-80">
                  Memory
                </span>
                <span className="text-2xl font-bold tracking-[-0.02em] mt-0.5">
                  Winter Glass Studies
                </span>
                <span className="text-xs opacity-80 mt-0.5">
                  December 2026 · {photos.length} items
                </span>
              </div>
            </button>
          </div>
        )}

        {activeTab === 'albums' && !albumFilter && (
          <div className="px-4 pb-6 grid grid-cols-2 gap-3">
            {([
              { name: 'Recents', count: photos.length, img: photos[0]?.imageUrl },
              {
                name: 'Favorites',
                count: favorites.length,
                img: photos.find((p) => favorites.includes(p.id))?.imageUrl ?? photos[0]?.imageUrl,
              },
              {
                name: 'Wallpapers',
                count: photos.filter((p) => p.album === 'Wallpapers').length,
                img: photos[1]?.imageUrl,
              },
              {
                name: 'Architecture',
                count: photos.filter((p) => p.album === 'Architecture').length,
                img: photos[3]?.imageUrl,
              },
            ] as const).map((alb) => (
              <button
                key={alb.name}
                type="button"
                onClick={() => {
                  setAlbumFilter(alb.name);
                  setActiveTab('library');
                }}
                className="text-left cursor-pointer group"
              >
                <div className="aspect-square rounded-[14px] overflow-hidden bg-slate-200 dark:bg-zinc-900">
                  <img
                    src={alb.img}
                    alt={alb.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <p className="text-xs font-semibold mt-1.5">{alb.name}</p>
                <p className="text-[11px] opacity-55 tabular-nums">{alb.count}</p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bulk Action Bar or Bottom iOS Tab Bar */}
      {selectMode ? (
        <div
          className={`px-6 py-3.5 border-t flex items-center justify-between backdrop-blur-2xl ${
            isDark ? 'bg-[#121214]/95 border-white/10' : 'bg-[#F8F8FA]/95 border-slate-200'
          }`}
        >
          <span className="text-xs font-semibold tabular-nums">
            {selectedIds.length} selected
          </span>
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={deleteSelected}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF3B30] disabled:opacity-35 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      ) : (
        <div
          className={`px-3 pt-2 pb-4 border-t grid grid-cols-4 backdrop-blur-2xl shrink-0 ${
            isDark
              ? 'bg-[#0E0E10]/88 border-white/10'
              : 'bg-[#F9F9FB]/88 border-slate-200/80'
          }`}
        >
          {([
            { id: 'library', label: 'Library', icon: ImageIcon },
            { id: 'foryou', label: 'For You', icon: Sparkles },
            { id: 'albums', label: 'Albums', icon: Heart },
            { id: 'search', label: 'Search', icon: Search },
          ] as const).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id && !albumFilter;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setAlbumFilter(null);
                  setActiveTab(tab.id);
                }}
                className={`flex flex-col items-center gap-1 cursor-pointer harmony-press ${
                  active ? 'text-[#007AFF]' : isDark ? 'text-zinc-400' : 'text-slate-500'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
                <span className="text-[10px] font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
