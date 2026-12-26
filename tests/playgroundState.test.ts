import { describe, it, expect } from 'vitest';
import {
  addScreen,
  applyPresetToAll,
  createBlock,
  createInitialScreens,
  decodePlaygroundHash,
  duplicateBlock,
  encodePlaygroundHash,
  moveBlock,
  removeBlock,
  removeScreen,
  reorderBlocks,
  STARTER_TEMPLATES,
  updateBlock,
  updateScreenBlocks,
} from '../src/engine/playgroundState';

describe('Playground UI/UX Builder state helpers', () => {
  it('adds, reorders, duplicates, updates, and removes blocks cleanly', () => {
    const a = createBlock('top-bar', 'material-3e', 'apple-hig', 'fade-scale');
    const b = createBlock('toggle-row', 'gnome-gtk', 'match', 'slide-push', 'half');
    expect(a.layoutWidth).toBe('full');
    expect(b.layoutWidth).toBe('half');
    let list = [a, b];

    list = moveBlock(list, b.uid, 'up');
    expect(list[0].uid).toBe(b.uid);

    list = reorderBlocks(list, b.uid, a.uid);
    expect(list[0].uid).toBe(a.uid);
    expect(list[1].uid).toBe(b.uid);

    list = duplicateBlock(list, b.uid);
    expect(list).toHaveLength(3);
    expect(list[2].uid).not.toBe(b.uid);

    list = updateBlock(list, a.uid, {
      visualId: 'neobrutalism',
      motionId: 'teenage-eng',
      label: 'Custom Bar',
      layoutWidth: 'half',
    });
    const updatedA = list.find((item) => item.uid === a.uid);
    expect(updatedA?.visualId).toBe('neobrutalism');
    expect(updatedA?.motionId).toBe('teenage-eng');
    expect(updatedA?.label).toBe('Custom Bar');
    expect(updatedA?.layoutWidth).toBe('half');

    list = removeBlock(list, b.uid);
    expect(list).toHaveLength(2);
  });

  it('applies a unified Visual + Motion + Transition recipe to all placed blocks', () => {
    const blocks = STARTER_TEMPLATES['mobile-chat'].blocks;
    expect(blocks.length).toBeGreaterThanOrEqual(4);

    const unified = applyPresetToAll(blocks, 'nothing-os', 'teenage-eng', 'hard-cut');
    for (const blk of unified) {
      expect(blk.visualId).toBe('nothing-os');
      expect(blk.motionId).toBe('teenage-eng');
      expect(blk.transitionId).toBe('hard-cut');
    }
  });

  it('supports multi-screen add, update, and safe remove (never empties below 1 screen)', () => {
    let screens = createInitialScreens();
    expect(screens).toHaveLength(2);

    screens = addScreen(screens, 'Onboarding');
    expect(screens).toHaveLength(3);
    expect(screens[2].name).toBe('Onboarding');

    const added = createBlock('toast', 'apple-hig', 'match', 'sheet-rise', 'full');
    screens = updateScreenBlocks(screens, screens[2].id, (prev) => [...prev, added]);
    expect(screens[2].blocks).toHaveLength(1);

    screens = removeScreen(screens, screens[2].id);
    screens = removeScreen(screens, screens[1].id);
    expect(screens).toHaveLength(1);

    // Must keep at least 1 screen
    screens = removeScreen(screens, screens[0].id);
    expect(screens).toHaveLength(1);
  });

  it('encodes and decodes URL-hash state safely via base64url', () => {
    const state = {
      viewport: 'mobile' as const,
      activeScreenId: 'screen-1',
      screens: createInitialScreens(),
    };
    const hash = encodePlaygroundHash(state);
    expect(hash.startsWith('#pg=')).toBe(true);

    const decoded = decodePlaygroundHash(hash);
    expect(decoded).not.toBeNull();
    expect(decoded?.viewport).toBe('mobile');
    expect(decoded?.activeScreenId).toBe('screen-1');
    expect(decoded?.screens).toHaveLength(2);
    expect(decoded?.screens[0].blocks.some((b) => b.layoutWidth === 'half')).toBe(true);

    // Malformed hashes must safely return null
    expect(decodePlaygroundHash('')).toBeNull();
    expect(decodePlaygroundHash('#other=123')).toBeNull();
    expect(decodePlaygroundHash('#pg=!!!not-valid-base64!!!')).toBeNull();
  });
});
