import React from 'react';
import {
  Camera,
  CloudSun,
  Compass,
  Folder,
  Mail,
  MapPin,
  MessageCircle,
  Music,
  Phone,
  Settings,
} from 'lucide-react';

interface IosAppIconProps {
  id: string;
  size?: number;
}

/**
 * Crisp iOS-inspired squircle app icons with custom bespoke glyphs for
 * Calendar (live date), Clock (live analog hands), Photos (petal pinwheel),
 * Safari/Browser (compass dial), Notes (lined pad), Calculator (operator grid), and glossy top-rim lighting.
 */
export function IosAppIcon({ id, size = 56 }: IosAppIconProps) {
  const radius = Math.round(size * 0.24);
  const now = new Date();
  const weekday = now.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  const dayNum = String(now.getDate());
  const hourAngle = ((now.getHours() % 12) + now.getMinutes() / 60) * 30;
  const minAngle = now.getMinutes() * 6;

  const baseStyle: React.CSSProperties = {
    width: size,
    height: size,
    borderRadius: radius,
    boxShadow: '0 8px 18px -8px rgba(15, 23, 42, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.42)',
  };

  if (id === 'calendar') {
    return (
      <div
        style={baseStyle}
        className="bg-white flex flex-col items-center justify-center leading-none overflow-hidden"
      >
        <span className="text-[10px] font-bold tracking-[0.04em] text-[#FF3B30]">{weekday}</span>
        <span className="mt-0.5 text-[24px] font-light tracking-[-0.04em] text-slate-900 tabular-nums">
          {dayNum}
        </span>
      </div>
    );
  }

  if (id === 'clock') {
    return (
      <div style={baseStyle} className="bg-[#111318] flex items-center justify-center p-1.5">
        <svg viewBox="0 0 60 60" className="w-full h-full">
          <circle cx="30" cy="30" r="26" fill="#FFFFFF" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1="30"
              y1="7"
              x2="30"
              y2="11"
              stroke="#1C1C1E"
              strokeWidth="2"
              strokeLinecap="round"
              transform={`rotate(${deg} 30 30)`}
            />
          ))}
          <line
            x1="30"
            y1="30"
            x2="30"
            y2="18"
            stroke="#111318"
            strokeWidth="3"
            strokeLinecap="round"
            transform={`rotate(${hourAngle} 30 30)`}
          />
          <line
            x1="30"
            y1="30"
            x2="30"
            y2="12"
            stroke="#111318"
            strokeWidth="2.2"
            strokeLinecap="round"
            transform={`rotate(${minAngle} 30 30)`}
          />
          <circle cx="30" cy="30" r="2.6" fill="#FF9500" />
        </svg>
      </div>
    );
  }

  if (id === 'photos') {
    const petals = [
      '#FF3B30',
      '#FF9500',
      '#FFCC00',
      '#34C759',
      '#32ADE6',
      '#007AFF',
      '#5856D6',
      '#AF52DE',
    ];
    return (
      <div style={baseStyle} className="bg-white flex items-center justify-center p-2">
        <svg viewBox="0 0 60 60" className="w-full h-full">
          {petals.map((color, idx) => (
            <ellipse
              key={color}
              cx="30"
              cy="17"
              rx="7.5"
              ry="13"
              fill={color}
              opacity="0.82"
              transform={`rotate(${idx * 45} 30 30)`}
            />
          ))}
        </svg>
      </div>
    );
  }

  if (id === 'notes') {
    return (
      <div style={baseStyle} className="bg-white flex flex-col overflow-hidden">
        <div className="h-[26%] w-full bg-gradient-to-b from-[#FFD60A] to-[#FFCC00]" />
        <div className="flex-1 flex flex-col justify-evenly px-2.5 py-1.5">
          <div className="h-[2px] w-full bg-slate-200 rounded-full" />
          <div className="h-[2px] w-full bg-slate-200 rounded-full" />
          <div className="h-[2px] w-3/4 bg-slate-200 rounded-full" />
        </div>
      </div>
    );
  }

  if (id === 'calculator') {
    return (
      <div style={baseStyle} className="bg-[#1C1C1E] p-2.5 grid grid-cols-2 gap-1.5">
        <div className="rounded-full bg-[#3A3A3C] flex items-center justify-center text-white text-[13px] font-medium">+</div>
        <div className="rounded-full bg-[#3A3A3C] flex items-center justify-center text-white text-[13px] font-medium">−</div>
        <div className="rounded-full bg-[#3A3A3C] flex items-center justify-center text-white text-[13px] font-medium">×</div>
        <div className="rounded-full bg-[#FF9F0A] flex items-center justify-center text-white text-[13px] font-semibold">=</div>
      </div>
    );
  }

  if (id === 'browser') {
    const ticks = Array.from({ length: 24 }, (_, idx) => idx * 15);
    return (
      <div style={baseStyle} className="bg-white flex items-center justify-center p-1.5">
        <svg viewBox="0 0 60 60" className="w-full h-full">
          <defs>
            <linearGradient id="safariDial" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="52%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#0066FF" />
            </linearGradient>
          </defs>
          <circle cx="30" cy="30" r="26" fill="url(#safariDial)" />
          {ticks.map((deg) => {
            const isMajor = deg % 30 === 0;
            return (
              <line
                key={deg}
                x1="30"
                y1="6.5"
                x2="30"
                y2={isMajor ? '12.5' : '9.8'}
                stroke="#FFFFFF"
                strokeWidth={isMajor ? '1.6' : '1.1'}
                strokeLinecap="round"
                opacity={isMajor ? '0.95' : '0.78'}
                transform={`rotate(${deg} 30 30)`}
              />
            );
          })}
          <g transform="rotate(42 30 30)">
            <polygon points="30,9.5 34.4,30 25.6,30" fill="#FF3B30" />
            <polygon points="30,9.5 30,30 25.6,30" fill="#E62E24" />
            <polygon points="30,50.5 34.4,30 25.6,30" fill="#FFFFFF" />
            <polygon points="30,50.5 30,30 25.6,30" fill="#E2E8F0" />
          </g>
        </svg>
      </div>
    );
  }

  const paletteMap: Record<
    string,
    { bg: string; icon: React.ComponentType<{ className?: string }> }
  > = {
    phone: { bg: 'linear-gradient(180deg, #5CE676 0%, #24B844 100%)', icon: Phone },
    messages: { bg: 'linear-gradient(180deg, #5CE676 0%, #28C048 100%)', icon: MessageCircle },
    camera: { bg: 'linear-gradient(180deg, #D8DCE3 0%, #90959E 100%)', icon: Camera },
    music: { bg: 'linear-gradient(180deg, #FC5C7D 0%, #FA233B 100%)', icon: Music },
    mail: { bg: 'linear-gradient(180deg, #4AC3FF 0%, #0A6CFF 100%)', icon: Mail },
    maps: { bg: 'linear-gradient(180deg, #5BE29A 0%, #26A9E0 100%)', icon: MapPin },
    settings: { bg: 'linear-gradient(180deg, #BFC4CC 0%, #7B808A 100%)', icon: Settings },
    compass: { bg: 'linear-gradient(180deg, #2C2E33 0%, #0C0D10 100%)', icon: Compass },
    files: { bg: 'linear-gradient(180deg, #58B8FF 0%, #1C7CF6 100%)', icon: Folder },
    weather: { bg: 'linear-gradient(180deg, #50B5FF 0%, #1A73E8 100%)', icon: CloudSun },
  };

  const entry = paletteMap[id] ?? paletteMap.settings;
  const Icon = entry.icon;
  const darkGlyph = id === 'camera';

  return (
    <div
      style={{ ...baseStyle, background: entry.bg }}
      className="relative flex items-center justify-center overflow-hidden"
    >
      {/* Subtle iOS top specular highlight */}
      <div
        className="absolute inset-x-0 top-0 h-1/2 pointer-events-none"
        style={{
          background: 'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 100%)',
        }}
      />
      <div
        className="relative z-10 flex items-center justify-center"
        style={{ width: size * 0.5, height: size * 0.5 }}
      >
        <Icon className={`w-full h-full ${darkGlyph ? 'text-[#2C2E33]' : 'text-white'}`} />
      </div>
    </div>
  );
}
