import { describe, it, expect } from 'vitest';
import { LANGUAGES, LANGUAGE_ORDER, resolveRecipe } from '../src/data/languages';
import { TRANSITIONS, TRANSITION_ORDER } from '../src/data/transitions';

describe('Design Languages & Transitions catalog', () => {
  it('defines exactly 9 design languages and strictly excludes Xiaomi/MIUIX and One UI', () => {
    expect(LANGUAGE_ORDER).toHaveLength(9);
    const serialized = JSON.stringify(LANGUAGES).toLowerCase();
    expect(serialized).not.toContain('xiaomi');
    expect(serialized).not.toContain('miuix');
    expect(serialized).not.toContain('one ui');
    expect(serialized).not.toContain('samsung');
  });

  it('defines 7 distinct transition presets', () => {
    expect(TRANSITION_ORDER).toHaveLength(7);
    for (const id of TRANSITION_ORDER) {
      expect(TRANSITIONS[id]).toBeDefined();
      expect(TRANSITIONS[id].label.length).toBeGreaterThan(2);
    }
  });

  it('decouples visual style from motion physics when overridden and scales by speed', () => {
    const matched = resolveRecipe('material-3e', 'match', 'fade-scale', 1);
    expect(matched.visual.id).toBe('material-3e');
    expect(matched.motion.id).toBe('material-3e');

    const mixed = resolveRecipe('material-3e', 'apple-hig', 'container-morph', 0.5);
    expect(mixed.visual.id).toBe('material-3e');
    expect(mixed.motion.id).toBe('apple-hig');
    expect(mixed.transition.id).toBe('container-morph');
    expect(mixed.speed).toBe(0.5);

    const normal = resolveRecipe('ibm-carbon', 'ibm-carbon', 'slide-push', 1);
    const slow = resolveRecipe('ibm-carbon', 'ibm-carbon', 'slide-push', 0.25);
    const normalDur = 'duration' in normal.framerSnappy ? (normal.framerSnappy.duration ?? 0) : 0;
    const slowDur = 'duration' in slow.framerSnappy ? (slow.framerSnappy.duration ?? 0) : 0;
    expect(slowDur).toBeGreaterThan(normalDur * 3.5);
  });
});
