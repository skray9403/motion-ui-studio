import React, { useState } from 'react';
import { Play, RotateCcw, Sparkles } from 'lucide-react';
import type {
  CatalogItem,
  CustomSpringOverride,
  LanguageId,
  MotionOverrideId,
  SpeedFactor,
  TransitionId,
} from '../types/designSystem';
import { LANGUAGE_ORDER, LANGUAGES, resolveRecipe } from '../data/languages';
import { TRANSITION_ORDER, TRANSITIONS } from '../data/transitions';
import { DemoRenderer } from './demos/DemoRenderer';
import { CurveVisualizer } from './CurveVisualizer';
import { CodeDrawer } from './CodeDrawer';

export interface RecipeState {
  visualId: LanguageId;
  motionId: MotionOverrideId;
  transitionId: TransitionId;
}

interface LibraryStageProps {
  item: CatalogItem;
  compareMode: boolean;
  speed: SpeedFactor;
  recipeA: RecipeState;
  recipeB: RecipeState;
  onChangeA: (next: RecipeState) => void;
  onChangeB: (next: RecipeState) => void;
  customSpringA?: CustomSpringOverride;
  customSpringB?: CustomSpringOverride;
  onCustomSpringChangeA?: (next: CustomSpringOverride | undefined) => void;
  onCustomSpringChangeB?: (next: CustomSpringOverride | undefined) => void;
}

const RecipeControls: React.FC<{
  label?: string;
  state: RecipeState;
  onChange: (next: RecipeState) => void;
}> = ({ label, state, onChange }) => {
  const isMixed = state.motionId !== 'match' && state.motionId !== state.visualId;

  return (
    <div className="space-y-2.5">
      {label && (
        <div className="flex items-center justify-between">
          <span
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--sh-text-muted)' }}
          >
            {label}
          </span>
          {isMixed && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium"
              style={{
                background: 'var(--sh-primary-container)',
                color: 'var(--sh-on-primary-container)',
              }}
            >
              <Sparkles className="h-2.5 w-2.5" /> Mixed Recipe
            </span>
          )}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <label className="block">
          <span
            className="block text-[10px] font-medium uppercase tracking-wider mb-1 px-0.5"
            style={{ color: 'var(--sh-text-muted)' }}
          >
            Visual Style
          </span>
          <select
            value={state.visualId}
            onChange={(e) => onChange({ ...state, visualId: e.target.value as LanguageId })}
            className="shell-input w-full px-3 py-2 text-xs"
          >
            {LANGUAGE_ORDER.map((id) => (
              <option key={id} value={id}>
                {LANGUAGES[id].shortName}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span
            className="block text-[10px] font-medium uppercase tracking-wider mb-1 px-0.5"
            style={{ color: 'var(--sh-text-muted)' }}
          >
            Motion Physics
          </span>
          <select
            value={state.motionId}
            onChange={(e) => onChange({ ...state, motionId: e.target.value as MotionOverrideId })}
            className="shell-input w-full px-3 py-2 text-xs"
          >
            <option value="match">Match Visual</option>
            {LANGUAGE_ORDER.map((id) => (
              <option key={id} value={id}>
                {LANGUAGES[id].shortName} Physics
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span
            className="block text-[10px] font-medium uppercase tracking-wider mb-1 px-0.5"
            style={{ color: 'var(--sh-text-muted)' }}
          >
            Transition
          </span>
          <select
            value={state.transitionId}
            onChange={(e) => onChange({ ...state, transitionId: e.target.value as TransitionId })}
            className="shell-input w-full px-3 py-2 text-xs"
          >
            {TRANSITION_ORDER.map((id) => (
              <option key={id} value={id}>
                {TRANSITIONS[id].label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
};

export const LibraryStage: React.FC<LibraryStageProps> = ({
  item,
  compareMode,
  speed,
  recipeA,
  recipeB,
  onChangeA,
  onChangeB,
  customSpringA,
  customSpringB,
  onCustomSpringChangeA,
  onCustomSpringChangeB,
}) => {
  const [triggerNonce, setTriggerNonce] = useState(0);
  const [transitionNonce, setTransitionNonce] = useState(0);

  const resolvedA = resolveRecipe(
    recipeA.visualId,
    recipeA.motionId,
    recipeA.transitionId,
    speed,
    customSpringA
  );
  const resolvedB = resolveRecipe(
    recipeB.visualId,
    recipeB.motionId,
    recipeB.transitionId,
    speed,
    customSpringB
  );

  const renderPane = (
    paneId: string,
    title: string | undefined,
    state: RecipeState,
    resolved: ReturnType<typeof resolveRecipe>,
    onChange: (next: RecipeState) => void,
    customSpring: CustomSpringOverride | undefined,
    onCustomSpringChange: ((next: CustomSpringOverride | undefined) => void) | undefined
  ) => (
    <div className="shell-card p-5 flex flex-col gap-4">
      <RecipeControls label={title} state={state} onChange={onChange} />

      <div className="shell-inner min-h-[244px] p-5 flex items-center justify-center relative overflow-hidden">
        <DemoRenderer
          itemId={item.id}
          recipe={resolved}
          triggerNonce={triggerNonce}
          transitionNonce={transitionNonce}
          instanceId={paneId}
        />
      </div>

      <CurveVisualizer
        recipe={resolved}
        role={item.motionRole}
        compact={compareMode}
        customSpring={customSpring}
        onCustomSpringChange={onCustomSpringChange ? (next) => onCustomSpringChange(next) : undefined}
        onResetCustomSpring={onCustomSpringChange ? () => onCustomSpringChange(undefined) : undefined}
      />
    </div>
  );

  return (
    <div className="flex-1 min-w-0 space-y-4">
      {/* Header Card */}
      <div className="shell-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span
              className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider"
              style={{
                background: 'var(--sh-primary-container)',
                color: 'var(--sh-on-primary-container)',
              }}
            >
              {item.kind}
            </span>
            <h1 className="text-lg font-semibold" style={{ color: 'var(--sh-text)' }}>
              {item.name}
            </h1>
          </div>
          <p className="text-xs mt-1.5" style={{ color: 'var(--sh-text-muted)' }}>
            {item.desc}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setTriggerNonce((n) => n + 1)}
            className="shell-btn-primary px-4 py-2 text-xs flex items-center gap-1.5"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {compareMode ? 'Trigger Both' : 'Trigger Action'}
          </button>
          <button
            type="button"
            onClick={() => setTransitionNonce((n) => n + 1)}
            className="shell-btn-tonal px-3.5 py-2 text-xs flex items-center gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay Transition
          </button>
        </div>
      </div>

      {/* Single or Side-by-Side Stage */}
      <div className={compareMode ? 'grid grid-cols-1 xl:grid-cols-2 gap-4' : 'grid grid-cols-1 gap-4'}>
        {renderPane(
          'pane-a',
          compareMode ? 'Recipe A (Left)' : undefined,
          recipeA,
          resolvedA,
          onChangeA,
          customSpringA,
          onCustomSpringChangeA
        )}
        {compareMode &&
          renderPane(
            'pane-b',
            'Recipe B (Right)',
            recipeB,
            resolvedB,
            onChangeB,
            customSpringB,
            onCustomSpringChangeB
          )}
      </div>

      {/* Multi-Platform Code Export */}
      <CodeDrawer item={item} recipe={resolvedA} />
    </div>
  );
};
