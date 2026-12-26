import { describe, it, expect } from 'vitest';
import {
  applyPresetToAll,
  createBlock,
  createScreen,
  decodePlaygroundHash,
  duplicateBlock,
  encodePlaygroundHash,
  moveBlock,
  removeBlock,
  reorderBlocks,
  STARTER_TEMPLATES,
  updateBlock,
} from '../src/engine/playgroundState';

describe('Playground UI/UX Builder state helpers', () => {
  it('adds, reorders, duplicates, updates, and removes blocks cleanly', () => {
    const a = createBlock('top-bar', 'material-3e', 'apple-hig', 'fade-scale');
    const b = createBlock('toggle-row', 'gnome-gtk', 'match', 'slide-push');
    const c = createBlock('fab', 'apple-hig', 'match', 'sheet-rise', 'half');
    expect(c.layoutWidth).toBe('half');
    let list = [a, b, c];

    list = moveBlock(list, b.uid, 'up');
    expect(list[0].uid).toBe(b.uid);

    list = reorderBlocks(list, 2, 0);
    expect(list[0].uid).toBe(c.uid);

    list = duplicateBlock(list, b.uid);
    expect(list).toHaveLength(4);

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
    expect(list).toHaveLength(3);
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

  it('encodes and decodes multi-screen playground state via URL hash safely', () => {
    const s1 = createScreen('Home', STARTER_TEMPLATES['mobile-chat'].blocks.slice(0, 2));
    const s2 = createScreen('Detail', [
      createBlock('bottom-sheet', 'apple-hig', 'match', 'sheet-rise', 'half'),
      createBlock('toast', 'material-3e', 'apple-hig', 'fade-scale', 'half'),
    ]);

    const hash = encodePlaygroundHash({
      v: 2,
      viewport: 'mobile',
      screenTransition: 'container-morph',
      activeScreenIndex: 1,
      screens: [s1, s2],
    });
    expect(hash.startsWith('#pg=')).toBe(true);

    const decoded = decodePlaygroundHash(hash);
    expect(decoded).not.toBeNull();
    expect(decoded?.viewport).toBe('mobile');
    expect(decoded?.screenTransition).toBe('container-morph');
    expect(decoded?.activeScreenIndex).toBe(1);
    expect(decoded?.screens).toHaveLength(2);
    expect(decoded?.screens[1].blocks[0].layoutWidth).toBe('half');

    // Graceful fallback on malformed hashes
    expect(decodePlaygroundHash('#pg=!!!invalid!!!')).toBeNull();
    expect(decodePlaygroundHash('#unrelated')).toBeNull();
  });
});
