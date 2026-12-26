import React, { useMemo, useState } from 'react';
import { Activity, RotateCcw } from 'lucide-react';
import type { CustomSpringOverride, MotionSpec, ResolvedRecipe } from '../types/designSystem';
import {
  computeDampingRatio,
  estimateSettleMs,
  getPeakOvershoot,
  samplePhysicsCurve,
} from '../engine/springMath';

interface CurveVisualizerProps {
  recipe: ResolvedRecipe;
  role: 'snappy' | 'gentle' | 'effect';
  compact?: boolean;
  customSpring?: CustomSpringOverride;
  onCustomSpringChange?: (next: CustomSpringOverride) => void;
  onResetCustomSpring?: () => void;
  defaultShowVelocity?: boolean;
}

export const CurveVisualizer: React.FC<CurveVisualizerProps> = ({
  recipe,
  role,
  compact = false,
  customSpring,
  onCustomSpringChange,
  onResetCustomSpring,
  defaultShowVelocity = false,
}) => {
  const [showVelocity, setShowVelocity] = useState(defaultShowVelocity);

  const baseSpec = recipe.motion.physics[role];
  const effectiveSpring: CustomSpringOverride = useMemo(() => {
    if (customSpring) return customSpring;
    if (baseSpec.type === 'spring') {
      return {
        stiffness: Math.min(900, Math.max(100, baseSpec.stiffness)),
        damping: Math.min(60, Math.max(8, baseSpec.damping)),
        mass: Math.min(3.0, Math.max(0.4, baseSpec.mass)),
      };
    }
    return { stiffness: 420, damping: 30, mass: 1.0 };
  }, [customSpring, baseSpec]);

  const activeSpec: MotionSpec = useMemo(() => {
    if (customSpring) {
      return {
        type: 'spring',
        stiffness: customSpring.stiffness,
        damping: customSpring.damping,
        mass: customSpring.mass,
        label: `Custom Spring (k=${customSpring.stiffness}, c=${customSpring.damping}, m=${customSpring.mass.toFixed(1)})`,
      };
    }
    return baseSpec;
  }, [customSpring, baseSpec]);

  const dampingInfo = useMemo(() => {
    if (activeSpec.type === 'spring') {
      return computeDampingRatio(activeSpec.stiffness, activeSpec.damping, activeSpec.mass);
    }
    return null;
  }, [activeSpec]);

  const { pathD, velocityPathD, peakPct, settleMs, targetY, zeroVelY } = useMemo(() => {
    const pts = samplePhysicsCurve(activeSpec, 90, 700);
    const peak = getPeakOvershoot(pts);
    const settle = estimateSettleMs(pts);

    const w = 260;
    const h = compact ? 70 : 88;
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

    let maxAbsVel = 0.001;
    for (const p of pts) {
      const av = Math.abs(p.velocity);
      if (av > maxAbsVel) maxAbsVel = av;
    }
    // Map velocity centered around plot midpoint with gentle vertical padding
    const velMidY = padTop + plotH * 0.55;
    const velAmp = plotH * 0.42;
    const toVelY = (vel: number) => velMidY - (vel / maxAbsVel) * velAmp;

    const vd = pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(p.t).toFixed(1)} ${toVelY(p.velocity).toFixed(1)}`)
      .join(' ');

    return {
      pathD: d,
      velocityPathD: vd,
      peakPct: Math.max(0, (peak - 1) * 100),
      settleMs: Math.round(settle / recipe.speed),
      targetY: toY(1),
      zeroVelY: velMidY,
    };
  }, [activeSpec, compact, recipe.speed]);

  const svgH = compact ? 70 : 88;
  const accent = recipe.motion.tokens.accent;
  const velColor = '#c084fc';

  const zetaBadgeStyle =
    dampingInfo?.regime === 'underdamped'
      ? { background: 'rgba(251, 191, 36, 0.14)', color: '#fbbf24' }
      : dampingInfo?.regime === 'critically damped'
      ? { background: 'rgba(52, 211, 153, 0.14)', color: '#34d399' }
      : { background: 'rgba(168, 199, 250, 0.14)', color: '#a8c7fa' };

  return (
    <div className="shell-inner p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className="text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: 'var(--sh-text-muted)' }}
        >
          RK4 Curve · {customSpring ? 'Custom' : recipe.motion.shortName} ({role})
        </span>

        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
          {dampingInfo && (
            <span className="px-2 py-0.5 rounded-full font-medium" style={zetaBadgeStyle}>
              ζ={dampingInfo.zeta.toFixed(2)} · {dampingInfo.regime}
            </span>
          )}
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
            aria-pressed={showVelocity}
            onClick={() => setShowVelocity((v) => !v)}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border transition-colors ${
              showVelocity ? 'font-semibold' : ''
            }`}
            style={{
              background: showVelocity ? 'rgba(192, 132, 252, 0.16)' : 'transparent',
              borderColor: showVelocity ? 'rgba(192, 132, 252, 0.45)' : 'var(--sh-divider)',
              color: showVelocity ? velColor : 'var(--sh-text-muted)',
            }}
          >
            <Activity className="h-2.5 w-2.5" aria-hidden="true" />
            Velocity
          </button>
        </div>
      </div>

      <svg
        viewBox={`0 0 260 ${svgH}`}
        className="w-full overflow-visible"
        style={{ height: svgH }}
        role="img"
        aria-label={`Physics curve for ${customSpring ? 'custom spring' : recipe.motion.name}${showVelocity ? ' with velocity overlay' : ''}`}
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
              stroke="rgba(192, 132, 252, 0.18)"
              strokeWidth="0.8"
            />
            <path
              d={velocityPathD}
              fill="none"
              stroke={velColor}
              strokeWidth="1.6"
              strokeDasharray="4 3"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.9"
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

      <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
        <span className="truncate" style={{ color: 'var(--sh-text-muted)' }} title={activeSpec.label}>
          {activeSpec.label}
        </span>
        {showVelocity && (
          <span className="shrink-0" style={{ color: velColor }}>
            --- v(t)
          </span>
        )}
      </div>

      {onCustomSpringChange && (
        <div
          className="pt-2.5 space-y-2"
          style={{ borderTop: '1px solid var(--sh-divider)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: customSpring ? 'var(--sh-primary)' : 'var(--sh-text-muted)' }}
            >
              Live Physics Tuner {customSpring ? '· Override Active' : '· Preset'}
            </span>
            {customSpring && onResetCustomSpring && (
              <button
                type="button"
                onClick={onResetCustomSpring}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium hover:brightness-110 transition"
                style={{
                  background: 'var(--sh-surface-high)',
                  color: 'var(--sh-text)',
                  border: '1px solid var(--sh-divider)',
                }}
              >
                <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
                Reset to Preset
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[10px] font-mono">
            <label className="space-y-1">
              <div className="flex justify-between" style={{ color: 'var(--sh-text-muted)' }}>
                <span>Stiffness</span>
                <span style={{ color: 'var(--sh-text)' }}>{effectiveSpring.stiffness}</span>
              </div>
              <input
                type="range"
                min={100}
                max={900}
                step={10}
                value={effectiveSpring.stiffness}
                onChange={(e) =>
                  onCustomSpringChange({
                    ...effectiveSpring,
                    stiffness: Number(e.target.value),
                  })
                }
                aria-label="Spring Stiffness"
                className="w-full accent-[var(--sh-primary)] h-1.5 cursor-pointer"
              />
            </label>

            <label className="space-y-1">
              <div className="flex justify-between" style={{ color: 'var(--sh-text-muted)' }}>
                <span>Damping</span>
                <span style={{ color: 'var(--sh-text)' }}>{effectiveSpring.damping}</span>
              </div>
              <input
                type="range"
                min={8}
                max={60}
                step={1}
                value={effectiveSpring.damping}
                onChange={(e) =>
                  onCustomSpringChange({
                    ...effectiveSpring,
                    damping: Number(e.target.value),
                  })
                }
                aria-label="Spring Damping"
                className="w-full accent-[var(--sh-primary)] h-1.5 cursor-pointer"
              />
            </label>

            <label className="space-y-1">
              <div className="flex justify-between" style={{ color: 'var(--sh-text-muted)' }}>
                <span>Mass</span>
                <span style={{ color: 'var(--sh-text)' }}>{effectiveSpring.mass.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={0.4}
                max={3.0}
                step={0.1}
                value={effectiveSpring.mass}
                onChange={(e) =>
                  onCustomSpringChange({
                    ...effectiveSpring,
                    mass: Number(e.target.value),
                  })
                }
                aria-label="Spring Mass"
                className="w-full accent-[var(--sh-primary)] h-1.5 cursor-pointer"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
