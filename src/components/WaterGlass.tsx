import React, { useId } from 'react';

interface WaterGlassProps {
  currentOz: number;
  goalOz: number;
  height?: number;
}

export const WaterGlass: React.FC<WaterGlassProps> = ({
  currentOz,
  goalOz,
  height = 198,
}) => {
  const uid = useId().replace(/:/g, '');
  const ratio = Math.max(0, Math.min(1, goalOz > 0 ? currentOz / goalOz : 0));

  // Interior glass vertical bounds: top rim at y=22, inner bottom at y=184
  const innerTop = 26;
  const innerBottom = 182;
  const waterY = innerBottom - (innerBottom - innerTop) * ratio;

  // Tapered trapezoid math for crisp meniscus alignment with glass walls
  // Top left/right: (10, 14) .. (86, 14)
  // Bottom left/right: (18, 188) .. (78, 188)
  const t = (waterY - 14) / (188 - 14);
  const leftX = 10 + (18 - 10) * t + 3;
  const rightX = 86 - (86 - 78) * t - 3;
  const rx = Math.max(2, (rightX - leftX) / 2);
  const cx = (leftX + rightX) / 2;

  return (
    <svg
      viewBox="0 0 96 202"
      style={{ height, width: 'auto', overflow: 'visible', display: 'block' }}
      aria-label={`Water glass ${Math.round(ratio * 100)}% full`}
    >
      <defs>
        <clipPath id={`${uid}-inner`}>
          <path d="M 13 18 L 83 18 L 75 182 C 74.6 186, 21.4 186, 21 182 Z" />
        </clipPath>

        <linearGradient id={`${uid}-water`} x1="0" y1="0" x2="0.15" y2="1">
          <stop offset="0%" stopColor="#6ce0ff" stopOpacity="0.96" />
          <stop offset="32%" stopColor="#35a4f4" stopOpacity="0.94" />
          <stop offset="100%" stopColor="#1b5cb8" stopOpacity="0.96" />
        </linearGradient>

        <linearGradient id={`${uid}-meniscus`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8cecff" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#d4f7ff" stopOpacity="0.98" />
          <stop offset="100%" stopColor="#6ed3ff" stopOpacity="0.88" />
        </linearGradient>

        <linearGradient id={`${uid}-glass-body`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
          <stop offset="16%" stopColor="rgba(255,255,255,0.06)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0.02)" />
          <stop offset="84%" stopColor="rgba(255,255,255,0.07)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.2)" />
        </linearGradient>

        <linearGradient id={`${uid}-specular`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.44)" />
          <stop offset="55%" stopColor="rgba(255,255,255,0.1)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.22)" />
        </linearGradient>

        <filter id={`${uid}-water-glow`} x="-30%" y="-20%" width="160%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="#36a6ff" floodOpacity="0.38" />
        </filter>
      </defs>

      {/* Soft ambient reflection beneath glass */}
      <ellipse cx="48" cy="193" rx="28" ry="5" fill="rgba(54, 166, 255, 0.22)" />

      {/* Outer glass shell backdrop */}
      <path
        d="M 10 14 L 86 14 L 78 186 C 77.5 192, 18.5 192, 18 186 Z"
        fill={`url(#${uid}-glass-body)`}
      />

      {/* Clipped animated water column */}
      <g clipPath={`url(#${uid}-inner)`} filter={`url(#${uid}-water-glow)`}>
        <rect
          x="8"
          y={waterY}
          width="80"
          height={Math.max(0, 190 - waterY)}
          fill={`url(#${uid}-water)`}
          style={{ transition: 'y 0.55s cubic-bezier(0.22, 1, 0.36, 1), height 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />

        {/* Subtle inner liquid depth sheen */}
        {ratio > 0.03 && (
          <path
            d={`M ${leftX + 5} ${waterY + 4} L ${leftX + 12} ${waterY + 4} L 29 180 L 24 180 Z`}
            fill="rgba(255,255,255,0.16)"
            style={{ transition: 'all 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
          />
        )}

        {/* Top luminous water meniscus */}
        {ratio > 0.01 && (
          <ellipse
            cx={cx}
            cy={waterY}
            rx={rx}
            ry={4.6}
            fill={`url(#${uid}-meniscus)`}
            style={{ transition: 'cy 0.55s cubic-bezier(0.22, 1, 0.36, 1), rx 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
          />
        )}
      </g>

      {/* Thick refracted glass base */}
      <path
        d="M 19 181 C 28 185, 68 185, 77 181 L 78 187 C 77 192, 19 192, 18 187 Z"
        fill="rgba(220, 242, 255, 0.22)"
      />

      {/* Vertical left & right glass highlights */}
      <path d="M 15 22 L 21 22 L 26 177 L 21 177 Z" fill={`url(#${uid}-specular)`} opacity="0.65" />
      <path d="M 77 24 L 80 24 L 74 176 L 71 176 Z" fill="rgba(255,255,255,0.22)" />

      {/* Outer rim & crisp glass border */}
      <path
        d="M 10 14 L 18 186 C 18.5 192, 77.5 192, 78 186 L 86 14"
        fill="none"
        stroke="rgba(235, 248, 255, 0.45)"
        strokeWidth="1.4"
      />
      <ellipse
        cx="48"
        cy="14"
        rx="38"
        ry="4.2"
        fill="rgba(255,255,255,0.06)"
        stroke="rgba(240, 250, 255, 0.56)"
        strokeWidth="1.35"
      />
    </svg>
  );
};
