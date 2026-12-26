import React, { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import type { SpeedFactor } from './types/designSystem';
import { CATALOG_ITEMS } from './data/catalog';
import { decodePlaygroundHash } from './engine/playgroundState';
import { TopBar, type AppMode, type ShellDesign } from './components/TopBar';
import { Sidebar } from './components/Sidebar';
import { LibraryStage, type RecipeState } from './components/LibraryStage';
import { PlaygroundBuilder } from './components/PlaygroundBuilder';

export const App: React.FC = () => {
  const [shell, setShell] = useState<ShellDesign>('m3e');
  const [mode, setMode] = useState<AppMode>(() =>
    typeof window !== 'undefined' && decodePlaygroundHash(window.location.hash)
      ? 'playground'
      : 'library'
  );
  const [compareMode, setCompareMode] = useState(true);
  const [speed, setSpeed] = useState<SpeedFactor>(1);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(CATALOG_ITEMS[0].id);

  // Default Compare Pair: Material 3 Expressive vs Apple HIG
  const [recipeA, setRecipeA] = useState<RecipeState>({
    visualId: 'material-3e',
    motionId: 'match',
    transitionId: 'container-morph',
  });
  const [recipeB, setRecipeB] = useState<RecipeState>({
    visualId: 'apple-hig',
    motionId: 'match',
    transitionId: 'fade-scale',
  });

  const activeItem = CATALOG_ITEMS.find((i) => i.id === selectedId) ?? CATALOG_ITEMS[0];

  return (
    <MotionConfig reducedMotion="user">
      <div data-shell={shell} className="shell-root min-h-screen flex flex-col transition-colors duration-200">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-1.5 focus:rounded-lg focus:bg-black focus:text-white focus:text-xs"
        >
          Skip to content
        </a>

        <TopBar
          shell={shell}
          onShellChange={setShell}
          mode={mode}
          onModeChange={setMode}
          compareMode={compareMode}
          onCompareToggle={() => setCompareMode((c) => !c)}
          speed={speed}
          onSpeedChange={setSpeed}
        />

        <main id="main-content" className="mx-auto max-w-[1440px] w-full flex-1 px-4 sm:px-5 py-4 sm:py-5">
          {mode === 'library' ? (
            <div className="flex flex-col md:flex-row gap-5 items-start">
              <Sidebar
                items={CATALOG_ITEMS}
                selectedId={selectedId}
                search={search}
                onSearchChange={setSearch}
                onSelect={setSelectedId}
              />
              <LibraryStage
                item={activeItem}
                compareMode={compareMode}
                speed={speed}
                recipeA={recipeA}
                recipeB={recipeB}
                onChangeA={setRecipeA}
                onChangeB={setRecipeB}
              />
            </div>
          ) : (
            <PlaygroundBuilder speed={speed} />
          )}
        </main>
      </div>
    </MotionConfig>
  );
};

export default App;
