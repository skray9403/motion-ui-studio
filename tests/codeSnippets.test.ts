import { describe, it, expect } from 'vitest';
import { CATALOG_ITEMS } from '../src/data/catalog';
import { resolveRecipe } from '../src/data/languages';
import { generateCodeSnippets, generatePlaygroundExport } from '../src/data/codeSnippets';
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

  it('exports empty and populated playground screens cleanly across JSON, Compose, and Web', () => {
    expect(() => generatePlaygroundExport([], 'json')).not.toThrow();
    const blocks: PlaygroundBlock[] = [
      {
        uid: 'b1',
        type: 'top-bar',
        label: 'TeleFluid',
        visualId: 'material-3e',
        motionId: 'apple-hig',
        transitionId: 'fade-scale',
      },
      {
        uid: 'b2',
        type: 'toggle-row',
        label: 'Fluid Animations',
        visualId: 'gnome-gtk',
        motionId: 'match',
        transitionId: 'slide-push',
      },
    ];
    const jsonOut = generatePlaygroundExport(blocks, 'json');
    const parsed = JSON.parse(jsonOut);
    expect(parsed.blocks).toHaveLength(2);
    expect(parsed.blocks[0].visual).toBe('material-3e');
    expect(parsed.blocks[0].motion).toBe('apple-hig');

    const composeOut = generatePlaygroundExport(blocks, 'compose');
    expect(composeOut).toContain('TeleFluid');
    expect(composeOut).toContain('Fluid Animations');

    const webOut = generatePlaygroundExport(blocks, 'web');
    expect(webOut).toContain('motion.div');
  });
});
