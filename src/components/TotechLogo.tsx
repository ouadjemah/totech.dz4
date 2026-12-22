import React from 'react';

interface TotechLogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'light';
  showWordmark?: boolean;
}

export const TotechLogo: React.FC<TotechLogoProps> = ({
  size = 'md',
  variant = 'default',
  showWordmark = true,
}) => {
  const iconDimensions = size === 'sm' ? 36 : size === 'lg' ? 56 : 42;
  const textSize =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Faithful vector emblem matching @totech.dz Instagram avatar */}
      <div
        className="rounded-full bg-white shadow-sm ring-1 ring-black/10 flex items-center justify-center shrink-0"
        style={{ width: iconDimensions, height: iconDimensions }}
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          className="w-[82%] h-[82%]"
          aria-hidden="true"
        >
          {/* Smartphone rounded body */}
          <rect
            x="22"
            y="11"
            width="20"
            height="36"
            rx="4.8"
            stroke="#800B20"
            strokeWidth="2.8"
          />
          {/* Speaker line */}
          <line
            x1="28.5"
            y1="15.5"
            x2="35.5"
            y2="15.5"
            stroke="#800B20"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Dynamic orbital swoosh around smartphone */}
          <path
            d="M44 21.5 C52 24, 51.5 31.5, 33.5 36.5 C16.5 41.2, 12.5 34.5, 20.5 29.2"
            stroke="#800B20"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Charging cable tail ending in USB/Lightning plug */}
          <path
            d="M41.5 44.5 L47.5 38.5"
            stroke="#800B20"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <g transform="translate(49.5 36.5) rotate(45)">
            <rect x="-3" y="-3.5" width="6" height="6.5" rx="1.2" fill="#800B20" />
            <rect x="-1.5" y="-6.2" width="3" height="2.8" rx="0.6" fill="#800B20" />
          </g>
        </svg>
      </div>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-display font-bold tracking-[0.14em] uppercase ${textSize}`}
          >
            <span className={variant === 'light' ? 'text-white' : 'text-[#111317]'}>
              TOTECH
            </span>
            <span className="text-[#800B20]">.DZ</span>
          </span>
          <span
            className={`text-[10px] font-medium tracking-wider uppercase mt-0.5 ${
              variant === 'light' ? 'text-zinc-400' : 'text-zinc-500'
            }`}
          >
            Phone &amp; PC Algérie
          </span>
        </div>
      )}
    </div>
  );
};
