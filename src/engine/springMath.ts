import type { CurvePoint, DampingRegime, MotionSpec } from '../types/designSystem';

function cubicBezier(p1x: number, p1y: number, p2x: number, p2y: number, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  // Solve B_x(u) = x using Newton-Raphson + bisection fallback
  let lo = 0;
  let hi = 1;
  let u = x;
  for (let i = 0; i < 12; i++) {
    const inv = 1 - u;
    const bx = 3 * inv * inv * u * p1x + 3 * inv * u * u * p2x + u * u * u;
    if (Math.abs(bx - x) < 1e-5) break;
    if (bx < x) lo = u;
    else hi = u;
    u = (lo + hi) * 0.5;
  }
  const inv = 1 - u;
  return 3 * inv * inv * u * p1y + 3 * inv * u * u * p2y + u * u * u;
}

/**
 * Compute numeric damping ratio (zeta = c / (2 * sqrt(k * m))) and regime label.
 */
export function computeDampingRatio(
  stiffness: number,
  damping: number,
  mass: number
): { zeta: number; regime: DampingRegime } {
  const safeK = Math.max(1e-6, stiffness);
  const safeM = Math.max(1e-6, mass);
  const zeta = damping / (2 * Math.sqrt(safeK * safeM));
  let regime: DampingRegime;
  if (zeta < 0.98) regime = 'underdamped';
  else if (zeta <= 1.02) regime = 'critically damped';
  else regime = 'overdamped';
  return { zeta, regime };
}

/**
 * Pure RK4 spring integrator or cubic-bezier sampler returning displacement (0 -> 1+)
 * and velocity (units/s) over time (ms).
 */
export function samplePhysicsCurve(spec: MotionSpec, samples = 80, totalMs = 700): CurvePoint[] {
  const points: CurvePoint[] = [];

  if (spec.type === 'tween') {
    const durMs = Math.max(10, spec.duration * 1000);
    const dtSec = Math.max(0.001, (totalMs / samples) / 1000);
    let prevValue = 0;
    for (let i = 0; i <= samples; i++) {
      const t = (i / samples) * totalMs;
      const progress = Math.min(1, t / durMs);
      const value =
        spec.ease === 'linear'
          ? progress
          : cubicBezier(spec.ease[0], spec.ease[1], spec.ease[2], spec.ease[3], progress);
      const velocity = i === 0 ? 0 : (value - prevValue) / dtSec;
      prevValue = value;
      points.push({ t, value, velocity });
    }
    return points;
  }

  // RK4 integration for damped harmonic oscillator: m*x'' + c*x' + k*(x - 1) = 0
  const { stiffness: k, damping: c, mass: m } = spec;
  let x = 0;
  let v = 0;
  const dt = 0.001; // 1ms fixed integration step
  const stepsPerSample = Math.max(1, Math.round(totalMs / samples));

  const accel = (pos: number, vel: number) => (-k * (pos - 1) - c * vel) / m;

  points.push({ t: 0, value: 0, velocity: 0 });
  for (let s = 1; s <= samples; s++) {
    for (let step = 0; step < stepsPerSample; step++) {
      const k1x = v;
      const k1v = accel(x, v);

      const k2x = v + 0.5 * dt * k1v;
      const k2v = accel(x + 0.5 * dt * k1x, v + 0.5 * dt * k1v);

      const k3x = v + 0.5 * dt * k2v;
      const k3v = accel(x + 0.5 * dt * k2x, v + 0.5 * dt * k2v);

      const k4x = v + dt * k3v;
      const k4v = accel(x + dt * k3x, v + dt * k3v);

      x += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
      v += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    }
    points.push({ t: s * stepsPerSample, value: x, velocity: v });
  }
  return points;
}

export function getPeakOvershoot(points: CurvePoint[]): number {
  let max = 0;
  for (const p of points) {
    if (p.value > max) max = p.value;
  }
  return max;
}

export function estimateSettleMs(points: CurvePoint[], tolerance = 0.015): number {
  for (let i = points.length - 1; i >= 0; i--) {
    if (Math.abs(points[i].value - 1) > tolerance) {
      return Math.round(points[Math.min(points.length - 1, i + 1)].t);
    }
  }
  return Math.round(points[0]?.t ?? 0);
}
