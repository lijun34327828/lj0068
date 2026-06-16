import { useMemo } from 'react';
import type { PathPoint } from '@/types';

interface Props {
  path: PathPoint[];
  progress: number;
  cellSize: number;
}

export default function PathPreview({ path, progress, cellSize }: Props) {
  const pathString = useMemo(() => {
    if (path.length === 0) return '';
    return path
      .map((p, i) => {
        const x = p.x * cellSize + cellSize / 2;
        const y = p.y * cellSize + cellSize / 2;
        return `${i === 0 ? 'M' : 'L'}${x},${y}`;
      })
      .join(' ');
  }, [path, cellSize]);

  const totalLength = useMemo(() => {
    if (path.length < 2) return 1;
    return (path.length - 1) * cellSize;
  }, [path, cellSize]);

  const visitorPos = useMemo(() => {
    if (path.length === 0) return { x: 0, y: 0 };
    const totalSteps = path.length - 1;
    const exactStep = progress * totalSteps;
    const idx = Math.floor(exactStep);
    const frac = exactStep - idx;

    if (idx >= totalSteps) {
      const last = path[path.length - 1];
      return { x: last.x * cellSize + cellSize / 2, y: last.y * cellSize + cellSize / 2 };
    }

    const curr = path[idx];
    const next = path[idx + 1];
    return {
      x: (curr.x + (next.x - curr.x) * frac) * cellSize + cellSize / 2,
      y: (curr.y + (next.y - curr.y) * frac) * cellSize + cellSize / 2,
    };
  }, [path, progress, cellSize]);

  const currentIndex = Math.min(
    Math.floor(progress * path.length),
    path.length - 1
  );

  if (path.length === 0) {
    return (
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
        <div className="px-4 py-2 rounded-full bg-[#C25B3E]/20 border border-[#C25B3E]/40 text-[#C25B3E] text-sm">
          无有效参观路径
        </div>
      </div>
    );
  }

  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none z-20"
      style={{ overflow: 'visible' }}
    >
      <defs>
        <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8BB8A0" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#D4A853" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#C25B3E" stopOpacity="0.9" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <path
        d={pathString}
        fill="none"
        stroke="rgba(245,241,232,0.1)"
        strokeWidth={cellSize * 0.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d={pathString}
        fill="none"
        stroke="url(#pathGradient)"
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={`${progress * totalLength} ${totalLength}`}
        filter="url(#glow)"
      />

      <path
        d={pathString}
        fill="none"
        stroke="rgba(245,241,232,0.9)"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={`${progress * totalLength} ${totalLength}`}
      />

      {path.map((p, i) => (
        <g key={`step-${i}`}>
          <circle
            cx={p.x * cellSize + cellSize / 2}
            cy={p.y * cellSize + cellSize / 2}
            r={i <= currentIndex ? 6 : 3}
            fill={i <= currentIndex ? '#D4A853' : 'rgba(245,241,232,0.3)'}
            stroke={i <= currentIndex ? 'rgba(255,255,255,0.5)' : 'transparent'}
            strokeWidth={1.5}
            className="transition-all duration-300"
          />
          {i <= currentIndex && i > 0 && i % 3 === 0 && (
            <circle
              cx={p.x * cellSize + cellSize / 2}
              cy={p.y * cellSize + cellSize / 2}
              r={10}
              fill="none"
              stroke="#D4A853"
              strokeWidth={1.5}
              opacity={0.5}
              className="animate-ping"
              style={{ transformOrigin: `${p.x * cellSize + cellSize / 2}px ${p.y * cellSize + cellSize / 2}px` }}
            />
          )}
        </g>
      ))}

      <g transform={`translate(${visitorPos.x}, ${visitorPos.y})`}>
        <circle
          r={18}
          fill="rgba(212,168,83,0.15)"
          className="animate-ping"
        />
        <circle
          r={12}
          fill="rgba(212,168,83,0.3)"
          className="animate-pulse"
        />
        <circle
          r={9}
          fill="#D4A853"
          stroke="white"
          strokeWidth={2}
        />
        <text
          y={-22}
          textAnchor="middle"
          fontSize={20}
          style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))' }}
        >
          🚶
        </text>
      </g>
    </svg>
  );
}
