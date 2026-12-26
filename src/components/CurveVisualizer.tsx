import React, { useMemo, useState } from 'react';
import { Activity, RotateCcw, Sliders } from 'lucide-react';
import type { CustomSpringOverride, ResolvedRecipe } from '../types/designSystem';
import {
  computeDampingRatio,
  estimateSettleMs,
  getPeakOvershoot,
  getPeakVelocity,
  samplePhysicsCurve,
} from '../engine/springMath';

interface CurveVisualizerProps {
  recipe: ResolvedRecipe;
  role: 'snappy' | 'gentle' | 'effect';
  compact?: boolean;
  onTuneSpring?: (next: CustomSpringOverride) => void;
  onResetSpring?: () => void;
}

export const CurveVisualizer: React.FC<CurveVisualizerProps> = ({
  recipe,
  role,
  compact = false,
  onTuneSpring,
  onResetSpring,
}) => {
  const [showVelocity, setShowVelocity] = useState(true);
  const [tunerOpen, setTunerOpen] = useState(false);

  const spec = recipe.motion.physics[role];
  const baseSpring =
    recipe.customSpring ??
    (spec.type === 'spring'
      ? { stiffness: spec.stiffness, damping: spec.damping, mass: spec.mass }
      : { stiffness: 420, damping: 30, mass: 1 });

  const dampingInfo = useMemo(
    () =>
      spec.type === 'spring'
        ? computeDampingRatio(spec.stiffness, spec.damping, spec.mass)
        : null,
    [spec]
  );

  const { pathD, velPathD, peakPct, peakVel, settleMs, targetY, zeroVelY } = useMemo(() => {
    const pts = samplePhysicsCurve(spec, 90, 700);
    const peak = getPeakOvershoot(pts);
    const maxVel = Math.max(0.5, getPeakVelocity(pts));
    const settle = estimateSettleMs(pts);

    const w = 260;
    const h = compact ? 68 : 88;
    const padX = 8;
    const padTop = 14;
    const padBot = 10;
    const maxVal = Math.max(1.25, peak + 0.08);
    const plotW = w - padX * 2;
    const plotH = h - padTop - padBot;

    const toX = (t: number) => padX + (t / 700) * plotW;
    const toY = (v: number) => padTop + plotH * (1 - v / maxVal);
    // Normalize velocity onto [0.15..0.95] of plot height
    const toVelY = (vel: number) => {
      const norm = (vel / maxVel) * 0.42 + 0.5;
      return padTop + plotH * (1 - Math.min(1.05, Math.max(0.02, norm)));
    };

    const d = pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(p.t).toFixed(1)} ${toY(p.value).toFixed(1)}`)
      .join(' ');

    const vd = pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(p.t).toFixed(1)} ${toVelY(p.velocity).toFixed(1)}`)
      .join(' ');

    return {
      pathD: d,
      velPathD: vd,
      peakPct: Math.max(0, (peak - 1) * 100),
      peakVel: maxVel,
      settleMs: Math.round(settle / recipe.speed),
      targetY: toY(1),
      zeroVelY: toVelY(0),
    };
  }, [spec, compact, recipe.speed]);

  const svgH = compact ? 68 : 88;
  const accent = recipe.motion.tokens.accent;

  return (
    <div className="shell-inner p-3.5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className="text-[11px] font-semibold uppercase tracking-wider truncate"
            style={{ color: 'var(--sh-text-muted)' }}
          >
            RK4 Curve · {recipe.customSpring ? 'Custom' : recipe.motion.shortName} ({role})
          </span>
          {dampingInfo && (
            <span
              className="px-1.5 py-0.5 rounded text-[10px] font-mono shrink-0"
              style={{
                background: 'var(--sh-surface-high)',
                color: 'var(--sh-text-muted)',
              }}
              title={`Damping ratio ζ = ${dampingInfo.zeta.toFixed(2)} (${dampingInfo.regime})`}
            >
              ζ={dampingInfo.zeta.toFixed(2)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[10px] font-mono">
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
          <button
            type="button"
            onClick={() => setShowVelocity((v) => !v)}
            aria-pressed={showVelocity}
            className="p-1 rounded hover:bg-white/10 transition-colors"
            style={{ color: showVelocity ? '#38bdf8' : 'var(--sh-text-muted)' }}
            title={showVelocity ? 'Hide velocity curve overlay' : 'Show velocity curve overlay'}
          >
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          {onTuneSpring && (
            <button
              type="button"
              onClick={() => setTunerOpen((o) => !o)}
              aria-pressed={tunerOpen}
              className="p-1 rounded hover:bg-white/10 transition-colors"
              style={{ color: tunerOpen || recipe.customSpring ? 'var(--sh-primary)' : 'var(--sh-text-muted)' }}
              title="Toggle Live Physics Tuner"
            >
              <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <svg
        viewBox={`0 0 260 ${svgH}`}
        className="w-full overflow-visible"
        style={{ height: svgH }}
        role="img"
        aria-label={`Physics displacement${showVelocity ? ' and velocity' : ''} curve for ${recipe.motion.name}`}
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
        <text
          x="250"
          y={targetY - 3}
          textAnchor="end"
          fontSize="8"
          fill="rgba(255,255,255,0.4)"
          fontFamily="JetBrains Mono, monospace"
        >
          1.0
        </text>
        {showVelocity && (
          <>
            <line
              x1="8"
              x2="252"
              y1={zeroVelY}
              y2={zeroVelY}
              stroke="rgba(56,189,248,0.14)"
              strokeWidth="0.75"
            />
            <path
              d={velPathD}
              fill="none"
              stroke="#38bdf8"
              strokeOpacity="0.65"
              strokeDasharray="4 3"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </>
        )}
        <path
          d={pathD}
          fill="none"
          stroke={accent}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
        <span className="truncate" style={{ color: 'var(--sh-text-muted)' }} title={spec.label}>
          {spec.label}
        </span>
        {showVelocity && (
          <span className="shrink-0 text-[10px]" style={{ color: '#38bdf8' }}>
            v_max {peakVel.toFixed(1)}/s
          </span>
        )}
      </div>

      {tunerOpen && onTuneSpring && (
        <div
          className="pt-2.5 mt-1 space-y-2"
          style={{ borderTop: '1px solid var(--sh-divider)' }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--sh-primary)' }}>
              Live Physics Tuner {dampingInfo ? `· ${dampingInfo.regime}` : ''}
            </span>
            {recipe.customSpring && onResetSpring && (
              <button
                type="button"
                onClick={onResetSpring}
                className="text-[10px] font-mono inline-flex items-center gap-1 px-2 py-0.5 rounded-full hover:brightness-110"
                style={{ background: 'var(--sh-surface-high)', color: 'var(--sh-text)' }}
              >
                <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" /> Reset Preset
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px] font-mono">
            <label className="block space-y-1">
              <div className="flex justify-between" style={{ color: 'var(--sh-text-muted)' }}>
                <span>Stiffness</span>
                <span style={{ color: 'var(--sh-text)' }}>{baseSpring.stiffness}</span>
              </div>
              <input
                type="range"
                min={100}
                max={900}
                step={10}
                value={baseSpring.stiffness}
                onChange={(e) =>
                  onTuneSpring({ ...baseSpring, stiffness: Number(e.target.value) })
                }
                aria-label="Spring Stiffness"
                className="w-full accent-[var(--sh-primary)]"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between" style={{ color: 'var(--sh-text-muted)' }}>
                <span>Damping</span>
                <span style={{ color: 'var(--sh-text)' }}>{baseSpring.damping}</span>
              </div>
              <input
                type="range"
                min={8}
                max={60}
                step={1}
                value={baseSpring.damping}
                onChange={(e) =>
                  onTuneSpring({ ...baseSpring, damping: Number(e.target.value) })
                }
                aria-label="Spring Damping"
                className="w-full accent-[var(--sh-primary)]"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between" style={{ color: 'var(--sh-text-muted)' }}>
                <span>Mass</span>
                <span style={{ color: 'var(--sh-text)' }}>{baseSpring.mass.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={0.4}
                max={3.0}
                step={0.1}
                value={baseSpring.mass}
                onChange={(e) =>
                  onTuneSpring({ ...baseSpring, mass: Number(e.target.value) })
                }
                aria-label="Spring Mass"
                className="w-full accent-[var(--sh-primary)]"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
