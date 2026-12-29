import React, { useEffect, useRef } from 'react';
import { AuroraTheme } from '../types';

interface Props {
  theme: AuroraTheme;
}

const PALETTES: Record<
  AuroraTheme,
  {
    skyTop: string;
    skyMid: string;
    skyBottom: string;
    primary: [number, number, number];
    secondary: [number, number, number];
    accent: [number, number, number];
    snowTint: string;
  }
> = {
  emerald: {
    skyTop: '#061419',
    skyMid: '#0b182b',
    skyBottom: '#070e16',
    primary: [36, 245, 134],
    secondary: [56, 224, 178],
    accent: [98, 125, 235],
    snowTint: 'rgba(130, 245, 195, 0.24)',
  },
  arctic: {
    skyTop: '#06131c',
    skyMid: '#0a1c2e',
    skyBottom: '#060c14',
    primary: [46, 232, 240],
    secondary: [68, 176, 255],
    accent: [120, 255, 220],
    snowTint: 'rgba(130, 230, 255, 0.24)',
  },
  violet: {
    skyTop: '#0b0c1e',
    skyMid: '#13112c',
    skyBottom: '#070812',
    primary: [82, 238, 180],
    secondary: [164, 108, 255],
    accent: [228, 120, 242],
    snowTint: 'rgba(180, 165, 255, 0.22)',
  },
};

export const AuroraBackground: React.FC<Props> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const stars = Array.from({ length: 145 }, (_, i) => ({
      x: ((Math.sin(i * 91.7) * 0.5 + 0.5) * 0.98 + 0.01),
      y: ((Math.cos(i * 47.3) * 0.5 + 0.5) * 0.68),
      r: (i % 7 === 0 ? 1.65 : i % 3 === 0 ? 1.15 : 0.72),
      phase: i * 1.3,
      speed: 0.4 + (i % 5) * 0.22,
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const palette = PALETTES[theme];

    const render = (timeMs: number) => {
      const t = timeMs * 0.00032;

      // 1. Deep night sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, width * 0.85, height);
      skyGrad.addColorStop(0, palette.skyTop);
      skyGrad.addColorStop(0.45, palette.skyMid);
      skyGrad.addColorStop(1, palette.skyBottom);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle atmospheric right-side cosmic indigo nebula glow
      const nebula = ctx.createRadialGradient(
        width * 0.78,
        height * 0.34,
        10,
        width * 0.76,
        height * 0.36,
        width * 0.48
      );
      nebula.addColorStop(
        0,
        `rgba(${palette.accent[0]}, ${palette.accent[1]}, ${palette.accent[2]}, 0.16)`
      );
      nebula.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = nebula;
      ctx.fillRect(0, 0, width, height);

      // 2. Twinkling stars
      for (const s of stars) {
        const twinkle = 0.45 + 0.55 * Math.sin(timeMs * 0.0014 * s.speed + s.phase);
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(240, 248, 255, ${(twinkle * 0.82).toFixed(3)})`;
        ctx.fill();
      }

      // 3. Flowing Aurora Borealis Curtains (silky vertical rays along sweeping S-curve)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      // Broad ambient emerald canopy glow (upper-left to center, matching reel)
      const mainGlow = ctx.createRadialGradient(
        width * (0.34 + Math.sin(t * 0.7) * 0.03),
        height * (0.28 + Math.cos(t * 0.5) * 0.02),
        width * 0.04,
        width * 0.36,
        height * 0.32,
        width * 0.48
      );
      mainGlow.addColorStop(
        0,
        `rgba(${palette.primary[0]}, ${palette.primary[1]}, ${palette.primary[2]}, 0.42)`
      );
      mainGlow.addColorStop(
        0.42,
        `rgba(${palette.secondary[0]}, ${palette.secondary[1]}, ${palette.secondary[2]}, 0.22)`
      );
      mainGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = mainGlow;
      ctx.fillRect(0, 0, width, height);

      // Vertical aurora ribbon curtains (3 sweeping layered ribbons)
      const ribbons = [
        {
          xStart: -0.05,
          xEnd: 0.64,
          yBase: 0.36,
          amp: 0.12,
          curtainH: 0.34,
          alpha: 0.26,
          col: palette.primary,
          freq: 2.1,
          speed: 1.0,
        },
        {
          xStart: 0.08,
          xEnd: 0.78,
          yBase: 0.29,
          amp: 0.09,
          curtainH: 0.28,
          alpha: 0.18,
          col: palette.secondary,
          freq: 2.8,
          speed: -0.75,
        },
        {
          xStart: 0.24,
          xEnd: 0.88,
          yBase: 0.42,
          amp: 0.07,
          curtainH: 0.22,
          alpha: 0.12,
          col: palette.primary,
          freq: 3.4,
          speed: 0.6,
        },
      ];

      for (const rib of ribbons) {
        const steps = 72;
        const startX = width * rib.xStart;
        const endX = width * rib.xEnd;
        const dx = (endX - startX) / steps;

        for (let i = 0; i < steps; i++) {
          const u = i / steps;
          const x = startX + i * dx;
          // Bell-curve fade at ribbon ends
          const edgeFade = Math.sin(u * Math.PI);
          const wave1 = Math.sin(u * rib.freq * Math.PI + t * rib.speed * 1.4);
          const wave2 = Math.cos(u * rib.freq * 1.9 * Math.PI - t * rib.speed * 0.9);
          const baseY =
            height * (rib.yBase + wave1 * rib.amp * 0.65 + wave2 * rib.amp * 0.35);

          // Ray flicker modulation
          const rayShimmer =
            0.55 + 0.45 * Math.sin(u * 26 + t * 3.2 * rib.speed);
          const rayH = height * rib.curtainH * (0.7 + 0.5 * edgeFade);
          const rayAlpha = rib.alpha * edgeFade * rayShimmer;

          const grad = ctx.createLinearGradient(x, baseY + 18, x, baseY - rayH);
          grad.addColorStop(
            0,
            `rgba(${rib.col[0]}, ${rib.col[1]}, ${rib.col[2]}, 0)`
          );
          grad.addColorStop(
            0.22,
            `rgba(${rib.col[0]}, ${rib.col[1]}, ${rib.col[2]}, ${rayAlpha.toFixed(3)})`
          );
          grad.addColorStop(
            0.58,
            `rgba(${palette.secondary[0]}, ${palette.secondary[1]}, ${palette.secondary[2]}, ${(rayAlpha * 0.55).toFixed(3)})`
          );
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.fillStyle = grad;
          ctx.fillRect(x - dx * 0.85, baseY - rayH, dx * 2.1, rayH + 22);
        }
      }

      // Luminous bright core curl right behind center-left peak (signature look from video!)
      const curlGlow = ctx.createRadialGradient(
        width * (0.47 + Math.sin(t) * 0.02),
        height * 0.42,
        12,
        width * 0.46,
        height * 0.41,
        width * 0.22
      );
      curlGlow.addColorStop(
        0,
        `rgba(${palette.primary[0]}, ${palette.primary[1]}, ${palette.primary[2]}, 0.55)`
      );
      curlGlow.addColorStop(
        0.5,
        `rgba(${palette.primary[0]}, ${palette.primary[1]}, ${palette.primary[2]}, 0.18)`
      );
      curlGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = curlGlow;
      ctx.fillRect(0, 0, width, height);

      ctx.restore();

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [theme]);

  const palette = PALETTES[theme];

  return (
    <div className="aurora-canvas-layer" aria-hidden="true">
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />

      {/* Iconic Alpine Mountain Silhouette + Snow-Dusted Ridges */}
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMax slice"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      >
        <defs>
          <linearGradient id="mtnBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1b262d" stopOpacity="0.82" />
            <stop offset="45%" stopColor="#10181f" stopOpacity="0.94" />
            <stop offset="100%" stopColor="#070c11" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="mtnMain" x1="0.2" y1="0" x2="0.6" y2="1">
            <stop offset="0%" stopColor="#202e32" stopOpacity="0.96" />
            <stop offset="28%" stopColor="#131c22" stopOpacity="0.98" />
            <stop offset="70%" stopColor="#0b1116" stopOpacity="1" />
            <stop offset="100%" stopColor="#060a0e" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="snowRidge" x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor="#d8f7eb" stopOpacity="0.34" />
            <stop offset="45%" stopColor={palette.snowTint} />
            <stop offset="100%" stopColor="rgba(12,20,24,0)" />
          </linearGradient>
          <linearGradient id="valleyMist" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(18, 36, 36, 0)" />
            <stop offset="42%" stopColor="rgba(16, 30, 34, 0.36)" />
            <stop offset="100%" stopColor="rgba(6, 10, 14, 0.92)" />
          </linearGradient>
        </defs>

        {/* Distant far-right low mountain ridge */}
        <path
          d="M 760 900 L 820 620 L 940 578 L 1060 612 L 1190 558 L 1315 604 L 1460 564 L 1600 615 L 1600 900 Z"
          fill="url(#mtnBack)"
          opacity="0.72"
        />

        {/* Iconic Central-Left Nordic Peak (matches the exact silhouette behind the widgets!) */}
        <path
          d="M -20 900 L -20 595 L 95 572 L 185 524 L 265 538 L 352 486 L 430 510 L 520 458 L 588 470 L 664 408 L 716 426 L 788 475 L 868 564 L 972 622 L 1120 658 L 1340 688 L 1620 706 L 1620 900 Z"
          fill="url(#mtnMain)"
        />

        {/* Illuminated Snow-Dusted Facets catching the Aurora */}
        <path
          d="M 664 408 L 626 485 L 668 518 L 692 478 L 716 426 Z"
          fill="url(#snowRidge)"
        />
        <path
          d="M 520 458 L 478 532 L 535 556 L 568 508 L 588 470 Z"
          fill="url(#snowRidge)"
          opacity="0.82"
        />
        <path
          d="M 352 486 L 304 562 L 368 585 L 408 536 L 430 510 Z"
          fill="url(#snowRidge)"
          opacity="0.74"
        />
        <path
          d="M 185 524 L 132 595 L 204 612 L 244 562 L 265 538 Z"
          fill="url(#snowRidge)"
          opacity="0.6"
        />
        <path
          d="M 788 475 L 748 552 L 818 594 L 868 564 Z"
          fill="url(#snowRidge)"
          opacity="0.46"
        />

        {/* Dark atmospheric mist blanket over bottom third for ultra-crisp glass legibility */}
        <rect x="0" y="540" width="1600" height="360" fill="url(#valleyMist)" />
      </svg>
    </div>
  );
};
