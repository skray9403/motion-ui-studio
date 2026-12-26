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

  it('generates mixed-recipe snippets reflecting separate visual, motion, transition, and custom tuned springs', () => {
    const recipe = resolveRecipe('material-3e', 'apple-hig', 'container-morph', 1, {
      stiffness: 520,
      damping: 26,
      mass: 1.2,
    });
    const snippets = generateCodeSnippets('comp-button', recipe);

    expect(snippets.compose).toContain('Material 3 Expressive');
    expect(snippets.compose).toContain('Apple HIG');
    expect(snippets.compose).toContain('Container Morph');
    expect(snippets.compose).toContain('stiffness = 520f');
    expect(snippets.swiftui).toContain('.interpolatingSpring(mass: 1.20, stiffness: 520, damping: 26)');
    expect(snippets.gtk4).toContain('adw_spring_params_new');
    expect(snippets.web).toContain('stiffness: 520');
  });

  it('exports empty and populated playground screens across JSON, Compose, SwiftUI, and Web including 2-col rows', () => {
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
      {
        uid: 'b3',
        type: 'toast',
        label: 'Saved',
        visualId: 'apple-hig',
        motionId: 'match',
        transitionId: 'fade-scale',
        layoutWidth: 'half',
      },
    ];
    const jsonOut = generatePlaygroundExport(blocks, 'json', 'HomeScreen');
    const parsed = JSON.parse(jsonOut);
    expect(parsed.schema).toBe('motion-ui-studio/screen-v2');
    expect(parsed.blocks).toHaveLength(3);
    expect(parsed.blocks[1].layoutWidth).toBe('half');

    const composeOut = generatePlaygroundExport(blocks, 'compose', 'HomeScreen');
    expect(composeOut).toContain('fun HomeScreen()');
    expect(composeOut).toContain('Row(');
    expect(composeOut).toContain('TeleFluid');
    expect(composeOut).toContain('Fluid Animations');

    const swiftOut = generatePlaygroundExport(blocks, 'swiftui', 'HomeScreen');
    expect(swiftOut).toContain('struct HomeScreen: View');
    expect(swiftOut).toContain('HStack(spacing: 12)');
    expect(swiftOut).toContain('TeleFluid');

    const webOut = generatePlaygroundExport(blocks, 'web', 'HomeScreen');
    expect(webOut).toContain('export function HomeScreen()');
    expect(webOut).toContain('col-span-1');
    expect(webOut).toContain('motion.div');
  });
});
