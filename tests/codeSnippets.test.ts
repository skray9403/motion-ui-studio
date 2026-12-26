import { describe, it, expect } from 'vitest';
import { CATALOG_ITEMS } from '../src/data/catalog';
import { resolveRecipe } from '../src/data/languages';
import {
  generateCodeSnippets,
  generatePlaygroundCode,
  generatePlaygroundExport,
} from '../src/data/codeSnippets';
import type { PlaygroundBlock } from '../src/types/designSystem';

describe('Catalog & Code Export Generator', () => {
  it('contains 10 components and 6 motion primitives with valid HTTPS library links', () => {
    const components = CATALOG_ITEMS.filter((i) => i.kind === 'component');
    const motions = CATALOG_ITEMS.filter((i) => i.kind === 'motion');
    expect(components).toHaveLength(10);
    expect(motions).toHaveLength(6);

    for (const item of CATALOG_ITEMS) {
      expect(item.libs.length).toBeGreaterThanOrEqual(2);
      for (const lib of item.libs) {
        expect(lib.url.startsWith('https://')).toBe(true);
      }
    }
  });

  it('generates mixed-recipe snippets reflecting separate visual, motion, and transition choices', () => {
    const recipe = resolveRecipe('material-3e', 'apple-hig', 'container-morph', 1);
    const snippets = generateCodeSnippets('comp-button', recipe);

    expect(snippets.compose).toContain('Material 3 Expressive');
    expect(snippets.compose).toContain('Apple HIG');
    expect(snippets.compose).toContain('Container Morph');
    expect(snippets.swiftui).toContain('.spring');
    expect(snippets.gtk4).toContain('AdwSpringAnimation');
    expect(snippets.web).toContain('motion.');
  });

  it('propagates tuned customSpring parameters into CodeDrawer snippets', () => {
    const recipe = resolveRecipe('material-3e', 'match', 'fade-scale', 1, {
      stiffness: 777,
      damping: 19,
      mass: 1.4,
    });
    const snippets = generateCodeSnippets('comp-button', recipe);
    expect(snippets.compose).toContain('777f');
    expect(snippets.swiftui).toContain('.interpolatingSpring(mass: 1.4, stiffness: 777, damping: 19)');
    expect(snippets.web).toContain('stiffness: 777');
    expect(snippets.web).toContain('damping: 19');
    expect(snippets.web).toContain('mass: 1.4');
  });

  it('exports empty and populated playground screens cleanly across Compose, SwiftUI, React TSX, and JSON', () => {
    expect(() => generatePlaygroundExport([], 'json')).not.toThrow();
    const blocks: PlaygroundBlock[] = [
      {
        uid: 'b1',
        type: 'top-bar',
        label: 'TeleFluid',
        visualId: 'material-3e',
        motionId: 'apple-hig',
        transitionId: 'fade-scale',
        layoutWidth: 'full',
      },
      {
        uid: 'b2',
        type: 'toggle-row',
        label: 'Fluid Animations',
        visualId: 'gnome-gtk',
        motionId: 'match',
        transitionId: 'slide-push',
        layoutWidth: 'half',
      },
    ];

    const customSpring = { stiffness: 520, damping: 24, mass: 1.1 };

    const jsonOut = generatePlaygroundCode(blocks, 'json', customSpring);
    const parsed = JSON.parse(jsonOut);
    expect(parsed.schema).toBe('motion-ui-studio/screen-v2');
    expect(parsed.blocks).toHaveLength(2);
    expect(parsed.blocks[1].layoutWidth).toBe('half');
    expect(parsed.customSpring.stiffness).toBe(520);

    const composeOut = generatePlaygroundCode(blocks, 'compose', customSpring);
    expect(composeOut).toContain('fun GeneratedScreen()');
    expect(composeOut).toContain('520f');
    expect(composeOut).toContain('TeleFluid');
    expect(composeOut).toContain('Fluid Animations');

    const swiftOut = generatePlaygroundCode(blocks, 'swiftui', customSpring);
    expect(swiftOut).toContain('struct GeneratedScreen: View');
    expect(swiftOut).toContain('.interpolatingSpring(mass: 1.1, stiffness: 520, damping: 24)');

    const webOut = generatePlaygroundCode(blocks, 'web', customSpring);
    expect(webOut).toContain('export function GeneratedScreen()');
    expect(webOut).toContain('col-span-1');
    expect(webOut).toContain('stiffness: 520');
  });
});
