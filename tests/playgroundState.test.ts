import { describe, it, expect } from 'vitest';
import {
  applyPresetToAll,
  createBlock,
  duplicateBlock,
  moveBlock,
  removeBlock,
  STARTER_TEMPLATES,
  updateBlock,
} from '../src/engine/playgroundState';

describe('Playground UI/UX Builder state helpers', () => {
  it('adds, reorders, duplicates, updates, and removes blocks cleanly', () => {
    const a = createBlock('top-bar', 'material-3e', 'apple-hig', 'fade-scale');
    const b = createBlock('toggle-row', 'gnome-gtk', 'match', 'slide-push');
    let list = [a, b];

    list = moveBlock(list, b.uid, 'up');
    expect(list[0].uid).toBe(b.uid);

    list = duplicateBlock(list, b.uid);
    expect(list).toHaveLength(3);
    expect(list[1].uid).not.toBe(b.uid);

    list = updateBlock(list, a.uid, { visualId: 'neobrutalism', motionId: 'teenage-eng', label: 'Custom Bar' });
    const updatedA = list.find((item) => item.uid === a.uid);
    expect(updatedA?.visualId).toBe('neobrutalism');
    expect(updatedA?.motionId).toBe('teenage-eng');
    expect(updatedA?.label).toBe('Custom Bar');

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
});
