import React, { useId } from 'react';
import { MuscleGroup } from '../types';

interface AnatomyFigureProps {
  /** Completed/trained sets per muscle group (glows bright neon emerald-mint) */
  muscles: Partial<Record<MuscleGroup, number>>;
  /** Planned/upcoming sets to train today (glows cool luminous arctic cyan-blue when not yet trained!) */
  plannedMuscles?: Partial<Record<MuscleGroup, number>>;
  /** Temporarily spotlighted muscles (e.g. when hovering an exercise or target chip) */
  highlightMuscles?: MuscleGroup[];
  /** Optional click callback when a user clicks a muscle group on the figure */
  onMuscleClick?: (muscle: MuscleGroup) => void;
  /** 'front' for the compact Today card hero; 'both' for the full Workout dual-body view */
  mode?: 'front' | 'both';
  height?: number;
}

function useMuscleStyle(
  muscles: Partial<Record<MuscleGroup, number>>,
  plannedMuscles: Partial<Record<MuscleGroup, number>> | undefined,
  highlightMuscles: MuscleGroup[] | undefined,
  onMuscleClick: ((muscle: MuscleGroup) => void) | undefined,
  uid: string
) {
  const hasHighlight = Boolean(highlightMuscles && highlightMuscles.length > 0);

  const getProps = (group: MuscleGroup) => {
    const trained = muscles[group] ?? 0;
    const planned = plannedMuscles?.[group] ?? 0;
    const isHighlighted = highlightMuscles?.includes(group) ?? false;

    const interactiveProps = onMuscleClick
      ? {
          onClick: () => onMuscleClick(group),
          style: { cursor: 'pointer', transition: 'opacity 0.2s ease, filter 0.2s ease' },
        }
      : {
          style: { transition: 'opacity 0.2s ease, filter 0.2s ease' },
        };

    // 1. Highlighted by hover / chip focus: vibrant radiant highlight
    if (isHighlighted) {
      return {
        ...interactiveProps,
        fill: trained > 0 ? `url(#${uid}-glow-high)` : `url(#${uid}-planned-high)`,
        stroke: trained > 0 ? 'rgba(215, 255, 240, 0.92)' : 'rgba(180, 240, 255, 0.92)',
        strokeWidth: 1.4,
        filter: trained > 0 ? `url(#${uid}-blur-strong)` : `url(#${uid}-blur-cyan)`,
        opacity: 1,
      };
    }

    // 2. Completed / Trained sets: Neon Emerald-Mint
    if (trained > 0) {
      const level = trained >= 3 ? 'high' : trained >= 2 ? 'med' : 'low';
      const fill =
        level === 'high'
          ? `url(#${uid}-glow-high)`
          : level === 'med'
            ? `url(#${uid}-glow-med)`
            : `url(#${uid}-glow-low)`;
      const filter =
        level === 'high'
          ? `url(#${uid}-blur-strong)`
          : `url(#${uid}-blur-soft)`;
      return {
        ...interactiveProps,
        fill,
        stroke:
          level === 'high'
            ? 'rgba(195, 255, 232, 0.78)'
            : 'rgba(110, 245, 196, 0.5)',
        strokeWidth: 1.05,
        filter,
        opacity: hasHighlight ? 0.45 : 1,
      };
    }

    // 3. Planned to train today (0 sets done yet): Luminous Arctic Cyan-Blue!
    if (planned > 0) {
      const strongPlan = planned >= 4;
      return {
        ...interactiveProps,
        fill: strongPlan
          ? `url(#${uid}-planned-high)`
          : `url(#${uid}-planned-soft)`,
        stroke: strongPlan
          ? 'rgba(155, 232, 255, 0.72)'
          : 'rgba(112, 210, 255, 0.48)',
        strokeWidth: 1.15,
        filter: `url(#${uid}-blur-cyan)`,
        opacity: hasHighlight ? 0.42 : 0.95,
      };
    }

    // 4. Untargeted resting muscle
    return {
      ...interactiveProps,
      fill: `url(#${uid}-base)`,
      stroke: 'rgba(10, 14, 17, 0.78)',
      strokeWidth: 1.1,
      filter: undefined as string | undefined,
      opacity: hasHighlight ? 0.55 : 0.95,
    };
  };

  return { getProps };
}

const AnatomyDefs: React.FC<{ uid: string }> = ({ uid }) => (
  <defs>
    <linearGradient id={`${uid}-base`} x1="0.15" y1="0" x2="0.85" y2="1">
      <stop offset="0%" stopColor="#6c757d" />
      <stop offset="45%" stopColor="#3f464c" />
      <stop offset="100%" stopColor="#23282c" />
    </linearGradient>
    <linearGradient id={`${uid}-head`} x1="0.3" y1="0.1" x2="0.8" y2="0.95">
      <stop offset="0%" stopColor="#778087" />
      <stop offset="55%" stopColor="#42494f" />
      <stop offset="100%" stopColor="#252a2e" />
    </linearGradient>

    {/* Trained (Completed) — Neon Emerald-Mint */}
    <radialGradient id={`${uid}-glow-low`} cx="50%" cy="42%" r="65%">
      <stop offset="0%" stopColor="#8effd4" />
      <stop offset="55%" stopColor="#45c898" />
      <stop offset="100%" stopColor="#1d664f" />
    </radialGradient>
    <radialGradient id={`${uid}-glow-med`} cx="50%" cy="40%" r="68%">
      <stop offset="0%" stopColor="#b8ffe4" />
      <stop offset="50%" stopColor="#4ef0b5" />
      <stop offset="100%" stopColor="#1e8a67" />
    </radialGradient>
    <radialGradient id={`${uid}-glow-high`} cx="50%" cy="38%" r="72%">
      <stop offset="0%" stopColor="#e2fff4" />
      <stop offset="38%" stopColor="#66ffca" />
      <stop offset="78%" stopColor="#28cf96" />
      <stop offset="100%" stopColor="#147a57" />
    </radialGradient>

    {/* Planned (Up Next / Going to Train) — Luminous Arctic Cyan-Blue */}
    <radialGradient id={`${uid}-planned-soft`} cx="50%" cy="42%" r="68%">
      <stop offset="0%" stopColor="#a4ebff" />
      <stop offset="55%" stopColor="#3ca8e8" />
      <stop offset="100%" stopColor="#1a4e7a" />
    </radialGradient>
    <radialGradient id={`${uid}-planned-high`} cx="50%" cy="38%" r="70%">
      <stop offset="0%" stopColor="#d2f6ff" />
      <stop offset="45%" stopColor="#52c8ff" />
      <stop offset="85%" stopColor="#247cc4" />
      <stop offset="100%" stopColor="#154774" />
    </radialGradient>

    <filter id={`${uid}-blur-soft`} x="-40%" y="-40%" width="180%" height="180%">
      <feDropShadow dx="0" dy="0" stdDeviation="4.5" floodColor="#48f0b5" floodOpacity="0.6" />
    </filter>
    <filter id={`${uid}-blur-strong`} x="-50%" y="-50%" width="200%" height="200%">
      <feDropShadow dx="0" dy="0" stdDeviation="7.5" floodColor="#56ffc6" floodOpacity="0.9" />
      <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#b8ffe6" floodOpacity="0.55" />
    </filter>
    <filter id={`${uid}-blur-cyan`} x="-45%" y="-45%" width="190%" height="190%">
      <feDropShadow dx="0" dy="0" stdDeviation="5.5" floodColor="#48c4ff" floodOpacity="0.72" />
    </filter>
  </defs>
);

const FrontBodySVG: React.FC<{
  muscles: Partial<Record<MuscleGroup, number>>;
  plannedMuscles?: Partial<Record<MuscleGroup, number>>;
  highlightMuscles?: MuscleGroup[];
  onMuscleClick?: (muscle: MuscleGroup) => void;
  uid: string;
  height: number;
}> = ({ muscles, plannedMuscles, highlightMuscles, onMuscleClick, uid, height }) => {
  const { getProps } = useMuscleStyle(
    muscles,
    plannedMuscles,
    highlightMuscles,
    onMuscleClick,
    uid
  );
  const chest = getProps('chest');
  const shoulders = getProps('shoulders');
  const traps = getProps('traps');
  const biceps = getProps('biceps');
  const triceps = getProps('triceps');
  const forearms = getProps('forearms');
  const abs = getProps('abs');
  const quads = getProps('quads');
  const calves = getProps('calves');

  return (
    <svg
      viewBox="0 0 180 350"
      style={{ height, width: 'auto', overflow: 'visible', display: 'block' }}
      aria-label="Front anatomical muscle diagram"
    >
      <AnatomyDefs uid={uid} />

      <ellipse cx="90" cy="172" rx="54" ry="136" fill="rgba(86, 240, 190, 0.04)" />

      {/* Head & Neck */}
      <path
        d="M 78 24 C 78 13, 102 13, 102 24 C 103 34, 100 44, 96 47 C 93 49, 87 49, 84 47 C 80 44, 77 34, 78 24 Z"
        fill={`url(#${uid}-head)`}
        stroke="rgba(10,14,17,0.75)"
        strokeWidth="1.1"
      />
      <path
        d="M 83 47 L 97 47 L 100 62 L 80 62 Z"
        fill={`url(#${uid}-base)`}
        stroke="rgba(10,14,17,0.75)"
        strokeWidth="1"
      />

      {/* Traps */}
      <path d="M 81 55 L 62 66 L 75 72 L 85 62 Z" {...traps} />
      <path d="M 99 55 L 118 66 L 105 72 L 95 62 Z" {...traps} />

      {/* Torso frame */}
      <path
        d="M 62 72 L 118 72 L 113 158 L 67 158 Z"
        fill="#1c2125"
        stroke="rgba(8,12,15,0.6)"
        strokeWidth="1"
      />

      {/* Chest */}
      <path
        d="M 89 72 C 79 71, 67 74, 62 82 C 60 91, 63 101, 72 103 C 80 104, 87 100, 89 94 Z"
        {...chest}
      />
      <path
        d="M 91 72 C 101 71, 113 74, 118 82 C 120 91, 117 101, 108 103 C 100 104, 93 100, 91 94 Z"
        {...chest}
      />

      {/* Shoulders */}
      <path
        d="M 63 67 C 52 70, 45 81, 47 96 C 51 99, 58 97, 61 88 C 63 81, 64 73, 63 67 Z"
        {...shoulders}
      />
      <path
        d="M 117 67 C 128 70, 135 81, 133 96 C 129 99, 122 97, 119 88 C 117 81, 116 73, 117 67 Z"
        {...shoulders}
      />

      {/* Triceps edge + Biceps */}
      <path d="M 46 95 C 43 106, 42 120, 46 131 L 51 128 L 52 98 Z" {...triceps} />
      <path d="M 134 95 C 137 106, 138 120, 134 131 L 129 128 L 128 98 Z" {...triceps} />

      <path
        d="M 59 95 C 62 108, 60 123, 53 133 C 48 131, 46 118, 48 104 C 50 97, 55 94, 59 95 Z"
        {...biceps}
      />
      <path
        d="M 121 95 C 118 108, 120 123, 127 133 C 132 131, 134 118, 132 104 C 130 97, 125 94, 121 95 Z"
        {...biceps}
      />

      {/* Forearms & Hands */}
      <path
        d="M 45 133 C 39 147, 36 164, 34 178 L 41 180 C 46 167, 52 151, 54 135 Z"
        {...forearms}
      />
      <path
        d="M 135 133 C 141 147, 144 164, 146 178 L 139 180 C 134 167, 128 151, 126 135 Z"
        {...forearms}
      />
      <path d="M 33 179 L 28 195 L 34 198 L 41 181 Z" fill={`url(#${uid}-base)`} stroke="rgba(10,14,17,0.75)" />
      <path d="M 147 179 L 152 195 L 146 198 L 139 181 Z" fill={`url(#${uid}-base)`} stroke="rgba(10,14,17,0.75)" />

      {/* Abs */}
      <path d="M 65 104 L 74 108 L 73 148 L 67 156 L 63 130 Z" {...abs} />
      <path d="M 115 104 L 106 108 L 107 148 L 113 156 L 117 130 Z" {...abs} />
      <rect x="75" y="106" width="13.5" height="12" rx="4" {...abs} />
      <rect x="91.5" y="106" width="13.5" height="12" rx="4" {...abs} />
      <rect x="75.5" y="120" width="13" height="12.5" rx="4" {...abs} />
      <rect x="91.5" y="120" width="13" height="12.5" rx="4" {...abs} />
      <rect x="76.5" y="134.5" width="12" height="13" rx="4" {...abs} />
      <rect x="91.5" y="134.5" width="12" height="13" rx="4" {...abs} />
      <path d="M 77 150 L 89 150 L 89 164 L 81 161 Z" {...abs} />
      <path d="M 91 150 L 103 150 L 99 161 L 91 164 Z" {...abs} />

      {/* Pelvis */}
      <path
        d="M 66 157 L 89 168 L 114 157 L 117 175 L 90 183 L 63 175 Z"
        fill="#242a2e"
        stroke="rgba(10,14,17,0.8)"
        strokeWidth="1"
      />

      {/* Quads */}
      <path
        d="M 63 173 C 58 198, 60 228, 68 248 L 79 248 C 82 225, 84 198, 86 181 Z"
        {...quads}
      />
      <path
        d="M 117 173 C 122 198, 120 228, 112 248 L 101 248 C 98 225, 96 198, 94 181 Z"
        {...quads}
      />
      <path d="M 86 182 C 88 202, 85 228, 79 246 L 74 244 C 77 224, 78 202, 80 183 Z" {...quads} />
      <path d="M 94 182 C 92 202, 95 228, 101 246 L 106 244 C 103 224, 102 202, 100 183 Z" {...quads} />

      {/* Knees */}
      <ellipse cx="73.5" cy="254" rx="6.5" ry="7.5" fill={`url(#${uid}-base)`} stroke="rgba(10,14,17,0.8)" />
      <ellipse cx="106.5" cy="254" rx="6.5" ry="7.5" fill={`url(#${uid}-base)`} stroke="rgba(10,14,17,0.8)" />

      {/* Calves */}
      <path
        d="M 67 261 C 62 280, 65 304, 69 326 L 78 326 C 82 304, 83 280, 79 261 Z"
        {...calves}
      />
      <path
        d="M 113 261 C 118 280, 115 304, 111 326 L 102 326 C 98 304, 97 280, 101 261 Z"
        {...calves}
      />

      {/* Feet */}
      <path d="M 68 326 L 79 326 L 80 338 L 62 339 C 61 334, 64 329, 68 326 Z" fill={`url(#${uid}-base)`} stroke="rgba(10,14,17,0.8)" />
      <path d="M 101 326 L 112 326 C 116 329, 119 334, 118 339 L 100 338 Z" fill={`url(#${uid}-base)`} stroke="rgba(10,14,17,0.8)" />
    </svg>
  );
};

const BackBodySVG: React.FC<{
  muscles: Partial<Record<MuscleGroup, number>>;
  plannedMuscles?: Partial<Record<MuscleGroup, number>>;
  highlightMuscles?: MuscleGroup[];
  onMuscleClick?: (muscle: MuscleGroup) => void;
  uid: string;
  height: number;
}> = ({ muscles, plannedMuscles, highlightMuscles, onMuscleClick, uid, height }) => {
  const { getProps } = useMuscleStyle(
    muscles,
    plannedMuscles,
    highlightMuscles,
    onMuscleClick,
    uid
  );
  const traps = getProps('traps');
  const upperBack = getProps('upperBack');
  const lats = getProps('lats');
  const shoulders = getProps('shoulders');
  const triceps = getProps('triceps');
  const forearms = getProps('forearms');
  const glutes = getProps('glutes');
  const hamstrings = getProps('hamstrings');
  const calves = getProps('calves');

  return (
    <svg
      viewBox="0 0 180 350"
      style={{ height, width: 'auto', overflow: 'visible', display: 'block' }}
      aria-label="Back anatomical muscle diagram"
    >
      <ellipse cx="90" cy="172" rx="54" ry="136" fill="rgba(86, 240, 190, 0.03)" />

      {/* Back of Head & Neck */}
      <path
        d="M 78 24 C 78 13, 102 13, 102 24 C 103 34, 99 44, 96 47 L 84 47 C 81 44, 77 34, 78 24 Z"
        fill={`url(#${uid}-head)`}
        stroke="rgba(10,14,17,0.75)"
        strokeWidth="1.1"
      />
      <path d="M 83 47 L 97 47 L 100 62 L 80 62 Z" fill={`url(#${uid}-base)`} stroke="rgba(10,14,17,0.75)" />

      {/* Traps */}
      <path d="M 84 54 L 64 68 L 76 84 L 90 108 L 104 84 L 116 68 L 96 54 Z" {...traps} />

      {/* Rear Shoulders */}
      <path d="M 64 68 C 52 71, 46 82, 47 97 C 52 99, 60 95, 64 85 Z" {...shoulders} />
      <path d="M 116 68 C 128 71, 134 82, 133 97 C 128 99, 120 95, 116 85 Z" {...shoulders} />

      {/* Upper Back */}
      <path d="M 64 82 L 77 84 L 89 108 L 72 108 L 62 96 Z" {...upperBack} />
      <path d="M 116 82 L 103 84 L 91 108 L 108 108 L 118 96 Z" {...upperBack} />

      {/* Lats */}
      <path d="M 62 96 L 89 109 L 89 148 L 72 146 C 65 130, 61 114, 62 96 Z" {...lats} />
      <path d="M 118 96 L 91 109 L 91 148 L 108 146 C 115 130, 119 114, 118 96 Z" {...lats} />

      {/* Lower back */}
      <path d="M 74 146 L 89 148 L 89 164 L 71 162 Z" fill={`url(#${uid}-base)`} stroke="rgba(10,14,17,0.78)" />
      <path d="M 106 146 L 91 148 L 91 164 L 109 162 Z" fill={`url(#${uid}-base)`} stroke="rgba(10,14,17,0.78)" />

      {/* Triceps */}
      <path d="M 47 96 C 43 110, 44 126, 49 135 C 55 135, 60 121, 60 105 C 60 97, 54 94, 47 96 Z" {...triceps} />
      <path d="M 133 96 C 137 110, 136 126, 131 135 C 125 135, 120 121, 120 105 C 120 97, 126 94, 133 96 Z" {...triceps} />

      {/* Forearms & Hands */}
      <path d="M 46 135 C 39 150, 36 165, 34 179 L 41 180 C 46 166, 52 151, 54 136 Z" {...forearms} />
      <path d="M 134 135 C 141 150, 144 165, 146 179 L 139 180 C 134 166, 128 151, 126 136 Z" {...forearms} />
      <path d="M 33 179 L 28 195 L 34 198 L 41 181 Z" fill={`url(#${uid}-base)`} stroke="rgba(10,14,17,0.75)" />
      <path d="M 147 179 L 152 195 L 146 198 L 139 181 Z" fill={`url(#${uid}-base)`} stroke="rgba(10,14,17,0.75)" />

      {/* Glutes */}
      <path d="M 67 161 C 61 174, 62 193, 73 198 C 82 200, 88 194, 89 184 L 89 164 Z" {...glutes} />
      <path d="M 113 161 C 119 174, 118 193, 107 198 C 98 200, 92 194, 91 184 L 91 164 Z" {...glutes} />

      {/* Hamstrings */}
      <path d="M 64 194 C 60 218, 63 238, 68 254 L 80 254 C 84 236, 86 214, 87 196 Z" {...hamstrings} />
      <path d="M 116 194 C 120 218, 117 238, 112 254 L 100 254 C 96 236, 94 214, 93 196 Z" {...hamstrings} />

      {/* Calves */}
      <path d="M 68 256 C 61 274, 63 296, 69 326 L 78 326 C 83 296, 84 274, 79 256 Z" {...calves} />
      <path d="M 112 256 C 119 274, 117 296, 111 326 L 102 326 C 97 296, 96 274, 101 256 Z" {...calves} />

      {/* Feet */}
      <path d="M 69 326 L 78 326 L 79 338 L 65 338 Z" fill={`url(#${uid}-base)`} stroke="rgba(10,14,17,0.8)" />
      <path d="M 102 326 L 111 326 L 115 338 L 101 338 Z" fill={`url(#${uid}-base)`} stroke="rgba(10,14,17,0.8)" />
    </svg>
  );
};

export const AnatomyFigure: React.FC<AnatomyFigureProps> = ({
  muscles,
  plannedMuscles,
  highlightMuscles,
  onMuscleClick,
  mode = 'front',
  height = 220,
}) => {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');

  if (mode === 'front') {
    return (
      <FrontBodySVG
        muscles={muscles}
        plannedMuscles={plannedMuscles}
        highlightMuscles={highlightMuscles}
        onMuscleClick={onMuscleClick}
        uid={uid}
        height={height}
      />
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '18px',
        width: '100%',
      }}
    >
      <FrontBodySVG
        muscles={muscles}
        plannedMuscles={plannedMuscles}
        highlightMuscles={highlightMuscles}
        onMuscleClick={onMuscleClick}
        uid={uid}
        height={height}
      />
      <BackBodySVG
        muscles={muscles}
        plannedMuscles={plannedMuscles}
        highlightMuscles={highlightMuscles}
        onMuscleClick={onMuscleClick}
        uid={uid}
        height={height}
      />
    </div>
  );
};
