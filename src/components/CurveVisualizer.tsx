import React, { useMemo } from 'react';
import type { ResolvedRecipe } from '../types/designSystem';
import { estimateSettleMs, getPeakOvershoot, samplePhysicsCurve } from '../engine/springMath';

interface CurveVisualizerProps {
  recipe: ResolvedRecipe;
  role: 'snappy' | 'gentle' | 'effect';
  compact?: boolean;
}

export const CurveVisualizer: React.FC<CurveVisualizerProps> = ({ recipe, role, compact = false }) => {
  const spec = recipe.motion.physics[role];
  const { pathD, peakPct, settleMs, targetY } = useMemo(() => {
    const pts = samplePhysicsCurve(spec, 90, 700);
    const peak = getPeakOvershoot(pts);
    const settle = estimateSettleMs(pts);

    const w = 260;
    const h = compact ? 64 : 84;
    const padX = 8;
    const padTop = 14;
    const padBot = 10;
    const maxVal = Math.max(1.25, peak + 0.08);
    const plotW = w - padX * 2;
    const plotH = h - padTop - padBot;

    const toX = (t: number) => padX + (t / 700) * plotW;
    const toY = (v: number) => padTop + plotH * (1 - v / maxVal);

    const d = pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(p.t).toFixed(1)} ${toY(p.value).toFixed(1)}`)
      .join(' ');

    return {
      pathD: d,
      peakPct: Math.max(0, (peak - 1) * 100),
      settleMs: Math.round(settle / recipe.speed),
      targetY: toY(1),
    };
  }, [spec, compact, recipe.speed]);

  const svgH = compact ? 64 : 84;
  const accent = recipe.motion.tokens.accent;

  return (
    <div className="shell-inner p-3.5">
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span
          className="text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: 'var(--sh-text-muted)' }}
        >
          RK4 Curve · {recipe.motion.shortName} ({role})
        </span>
        <div className="flex items-center gap-2 text-[10px] font-mono">
          <span
            className="px-2 py-0.5 rounded-full font-medium"
            style={
              peakPct > 0.5
                ? { background: 'rgba(251, 191, 36, 0.14)', color: '#fbbf24' }
                : { background: 'rgba(52, 211, 153, 0.14)', color: '#34d399' }
            }
          >
            {peakPct > 0.5 ? `+${peakPct.toFixed(1)}% bounce` : '0% zero-bounce'}
          </span>
          <span style={{ color: 'var(--sh-text-muted)' }}>~{settleMs}ms</span>
        </div>
      </div>

      <svg
        viewBox={`0 0 260 ${svgH}`}
        className="w-full overflow-visible"
        style={{ height: svgH }}
        role="img"
        aria-label={`Physics curve for ${recipe.motion.name}`}
      >
        <line
          x1="8"
          x2="252"
          y1={targetY}
          y2={targetY}
          stroke="rgba(255,255,255,0.16)"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        <text x="250" y={targetY - 3} textAnchor="end" fontSize="8" fill="rgba(255,255,255,0.4)" fontFamily="JetBrains Mono, monospace">
          1.0
        </text>
        <path
          d={pathD}
          fill="none"
          stroke={accent}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="mt-1 text-[11px] font-mono truncate" style={{ color: 'var(--sh-text-muted)' }} title={spec.label}>
        {spec.label}
      </div>
    </div>
  );
};
