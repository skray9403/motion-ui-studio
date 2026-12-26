import { describe, it, expect } from 'vitest';
import { LANGUAGES } from '../src/data/languages';
import {
  computeDampingRatio,
  estimateSettleMs,
  getPeakOvershoot,
  getPeakVelocity,
  samplePhysicsCurve,
} from '../src/engine/springMath';

describe('RK4 spring & bezier physics sampler', () => {
  it('produces measurable overshoot for underdamped springs (Material 3E & Teenage Engineering)', () => {
    const m3Curve = samplePhysicsCurve(LANGUAGES['material-3e'].physics.snappy);
    const teCurve = samplePhysicsCurve(LANGUAGES['teenage-eng'].physics.snappy);

    expect(getPeakOvershoot(m3Curve)).toBeGreaterThan(1.03);
    expect(getPeakOvershoot(teCurve)).toBeGreaterThan(1.02);
    expect(estimateSettleMs(m3Curve)).toBeGreaterThan(100);
    expect(getPeakVelocity(m3Curve)).toBeGreaterThan(2);
  });

  it('produces strictly zero overshoot for critically damped and bezier/linear systems', () => {
    const zeroBounceIds = ['gnome-gtk', 'ibm-carbon', 'jetbrains', 'neobrutalism', 'nothing-os', 'fluent'] as const;
    for (const id of zeroBounceIds) {
      const curve = samplePhysicsCurve(LANGUAGES[id].physics.snappy);
      expect(getPeakOvershoot(curve), `${id} should not overshoot`).toBeLessThanOrEqual(1.001);
      expect(curve[curve.length - 1].value).toBeCloseTo(1, 1);
    }
  });

  it('never returns NaN values across all 9 languages and roles (including velocity)', () => {
    for (const lang of Object.values(LANGUAGES)) {
      for (const role of ['snappy', 'gentle', 'effect'] as const) {
        const pts = samplePhysicsCurve(lang.physics[role]);
        expect(pts.length).toBeGreaterThan(20);
        for (const p of pts) {
          expect(Number.isFinite(p.t)).toBe(true);
          expect(Number.isFinite(p.value)).toBe(true);
          expect(Number.isFinite(p.velocity)).toBe(true);
        }
      }
    }
  });

  it('classifies damping ratio regimes accurately (underdamped, critically-damped, overdamped)', () => {
    const under = computeDampingRatio(650, 22, 1);
    expect(under.regime).toBe('underdamped');
    expect(under.zeta).toBeLessThan(0.94);

    const crit = computeDampingRatio(400, 40, 1);
    expect(crit.regime).toBe('critically-damped');
    expect(crit.zeta).toBeCloseTo(1.0, 2);

    const over = computeDampingRatio(200, 45, 1);
    expect(over.regime).toBe('overdamped');
    expect(over.zeta).toBeGreaterThan(1.06);
  });
});
