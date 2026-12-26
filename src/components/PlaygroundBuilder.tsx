import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Code2,
  Columns2,
  Copy,
  Download,
  Edit3,
  GripVertical,
  Link2,
  Monitor,
  Play,
  Plus,
  RotateCcw,
  Search,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CustomSpringOverride,
  LanguageId,
  MotionOverrideId,
  PlaygroundBlock,
  PlaygroundScreen,
  SpeedFactor,
  TransitionId,
} from '../types/designSystem';
import { LANGUAGE_ORDER, LANGUAGES, resolveRecipe } from '../data/languages';
import { TRANSITION_ORDER, TRANSITIONS } from '../data/transitions';
import {
  generatePlaygroundCode,
  type PlaygroundExportPlatform,
} from '../data/codeSnippets';
import {
  addScreen,
  applyPresetToAll,
  createBlock,
  createInitialScreens,
  decodePlaygroundHash,
  duplicateBlock,
  encodePlaygroundHash,
  moveBlock,
  PALETTE_ITEMS,
  removeBlock,
  removeScreen,
  reorderBlocks,
  STARTER_TEMPLATES,
  type TemplateId,
  updateBlock,
  updateScreenBlocks,
} from '../engine/playgroundState';
import {
  AccordionDemo,
  ButtonDemo,
  CardExpandDemo,
  FabDemo,
  PopoverDemo,
  SheetDemo,
  TabsDemo,
  ToastDemo,
  ToggleDemo,
} from './demos/ComponentDemos';
import { SwipeRowDemo } from './demos/MotionDemos';

interface PlaygroundBuilderProps {
  speed: SpeedFactor;
  customSpring?: CustomSpringOverride;
}

const PlacedBlockView: React.FC<{
  block: PlaygroundBlock;
  speed: SpeedFactor;
  replayNonce: number;
  customSpring?: CustomSpringOverride;
}> = ({ block, speed, replayNonce, customSpring }) => {
  const recipe = resolveRecipe(
    block.visualId,
    block.motionId,
    block.transitionId,
    speed,
    customSpring
  );
  const { tokens } = recipe.visual;
  const tr = recipe.transition;

  const renderContent = () => {
    switch (block.type) {
      case 'top-bar':
        return (
          <div
            style={{
              background: tokens.surfaceElevated,
              border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.surfaceBorder}`,
              borderRadius: tokens.radius,
              fontFamily: tokens.fontFamily,
              boxShadow: tokens.shadow,
            }}
            className="w-full px-3.5 py-2.5 flex items-center justify-between min-w-0"
          >
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate" style={{ color: tokens.surfaceText }}>
                {block.label}
              </div>
              {block.subtitle && (
                <div className="text-[10px] truncate" style={{ color: tokens.surfaceMuted }}>
                  {block.subtitle}
                </div>
              )}
            </div>
            <span className="h-2.5 w-2.5 rounded-full shrink-0 ml-2" style={{ background: tokens.accent }} />
          </div>
        );

      case 'search-bar':
        return (
          <div
            style={{
              background: tokens.surfaceBg,
              border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.surfaceBorder}`,
              borderRadius: tokens.pillRadius === 999 ? 999 : tokens.radius,
              fontFamily: tokens.fontFamily,
            }}
            className="w-full px-3.5 py-2 flex items-center gap-2 text-xs min-w-0"
          >
            <Search className="h-3.5 w-3.5 shrink-0" style={{ color: tokens.surfaceMuted }} />
            <span className="truncate" style={{ color: tokens.surfaceMuted }}>{block.label}</span>
          </div>
        );

      case 'segmented-tabs':
        return <TabsDemo recipe={recipe} triggerNonce={0} instanceId={`pg-${block.uid}`} />;

      case 'hero-card':
        return <CardExpandDemo recipe={recipe} triggerNonce={0} instanceId={`pg-${block.uid}`} />;

      case 'toggle-row':
        return (
          <div
            style={{
              background: tokens.surfaceElevated,
              border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.surfaceBorder}`,
              borderRadius: tokens.radius,
              fontFamily: tokens.fontFamily,
              boxShadow: tokens.shadow,
            }}
            className="w-full px-3 py-2.5 flex items-center justify-between gap-2 min-w-0"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate" style={{ color: tokens.surfaceText }}>
                {block.label}
              </div>
              {block.subtitle && (
                <div className="text-[10px] truncate" style={{ color: tokens.surfaceMuted }}>
                  {block.subtitle}
                </div>
              )}
            </div>
            <div className="scale-90 origin-right shrink-0">
              <ToggleDemo recipe={recipe} triggerNonce={0} instanceId={`pg-${block.uid}`} />
            </div>
          </div>
        );

      case 'button-group':
        return (
          <div className="w-full flex items-center justify-center gap-3 py-1">
            <ButtonDemo recipe={recipe} triggerNonce={0} instanceId={`pg-${block.uid}`} />
          </div>
        );

      case 'swipe-row':
        return <SwipeRowDemo recipe={recipe} triggerNonce={0} />;

      case 'accordion':
        return <AccordionDemo recipe={recipe} triggerNonce={0} instanceId={`pg-${block.uid}`} />;

      case 'popover':
        return <PopoverDemo recipe={recipe} triggerNonce={0} instanceId={`pg-${block.uid}`} />;

      case 'bottom-sheet':
        return <SheetDemo recipe={recipe} triggerNonce={0} instanceId={`pg-${block.uid}`} />;

      case 'toast':
        return <ToastDemo recipe={recipe} triggerNonce={0} instanceId={`pg-${block.uid}`} />;

      case 'fab':
        return (
          <div className="w-full flex justify-end pt-1">
            <FabDemo recipe={recipe} triggerNonce={0} instanceId={`pg-${block.uid}`} />
          </div>
        );
    }
  };

  return (
    <motion.div
      key={`${block.uid}-${block.transitionId}-${replayNonce}`}
      initial={tr.initial}
      animate={tr.animate}
      transition={
        tr.forceLinear
          ? { type: 'tween', duration: 0.08 / speed, ease: 'linear' }
          : recipe.framerSnappy
      }
      className="w-full flex justify-center min-w-0"
    >
      {renderContent()}
    </motion.div>
  );
};

const EXPORT_META: Record<PlaygroundExportPlatform, { label: string; ext: string; mime: string }> = {
  compose: { label: 'Compose', ext: 'kt', mime: 'text/x-kotlin;charset=utf-8' },
  swiftui: { label: 'SwiftUI', ext: 'swift', mime: 'text/x-swift;charset=utf-8' },
  web: { label: 'React TSX', ext: 'tsx', mime: 'text/typescript;charset=utf-8' },
  json: { label: 'JSON', ext: 'json', mime: 'application/json;charset=utf-8' },
};

export const PlaygroundBuilder: React.FC<PlaygroundBuilderProps> = ({ speed, customSpring }) => {
  const [initial] = useState(() => {
    const decoded =
      typeof window !== 'undefined' ? decodePlaygroundHash(window.location.hash) : null;
    if (decoded) return decoded;
    const screens = createInitialScreens();
    return {
      viewport: 'mobile' as const,
      activeScreenId: screens[0].id,
      screens,
    };
  });

  const [screens, setScreens] = useState<PlaygroundScreen[]>(initial.screens);
  const [activeScreenId, setActiveScreenId] = useState<string>(initial.activeScreenId);
  const [viewport, setViewport] = useState<'mobile' | 'desktop'>(initial.viewport);
  const [previewMode, setPreviewMode] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  const [defaultVisual, setDefaultVisual] = useState<LanguageId>('material-3e');
  const [defaultMotion, setDefaultMotion] = useState<MotionOverrideId>('apple-hig');
  const [defaultTransition, setDefaultTransition] = useState<TransitionId>('fade-scale');

  const [selectedUid, setSelectedUid] = useState<string | null>(
    () => initial.screens[0]?.blocks[0]?.uid ?? null
  );
  const [draggedUid, setDraggedUid] = useState<string | null>(null);
  const [dragOverUid, setDragOverUid] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const [exportOpen, setExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<PlaygroundExportPlatform>('compose');
  const [copiedExport, setCopiedExport] = useState(false);

  const activeScreen = screens.find((s) => s.id === activeScreenId) ?? screens[0];
  const blocks = activeScreen.blocks;
  const selectedBlock = blocks.find((b) => b.uid === selectedUid) ?? null;

  useEffect(() => {
    if (!exportOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExportOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exportOpen]);

  const mutateBlocks = (updater: (prev: PlaygroundBlock[]) => PlaygroundBlock[]) => {
    setScreens((prev) => updateScreenBlocks(prev, activeScreen.id, updater));
  };

  const handleAdd = (type: PlaygroundBlock['type']) => {
    const next = createBlock(type, defaultVisual, defaultMotion, defaultTransition, 'full');
    mutateBlocks((prev) => [...prev, next]);
    setSelectedUid(next.uid);
    setPreviewMode(false);
  };

  const handleLoadTemplate = (tplId: TemplateId) => {
    const tpl = STARTER_TEMPLATES[tplId];
    const cloned = tpl.blocks.map((b, i) => ({ ...b, uid: `${b.uid}_${Date.now()}_${i}` }));
    mutateBlocks(() => cloned);
    setViewport(tpl.viewport);
    setSelectedUid(cloned[0]?.uid ?? null);
    setReplayNonce((n) => n + 1);
  };

  const handleAddScreen = () => {
    const nextScreens = addScreen(screens);
    const created = nextScreens[nextScreens.length - 1];
    setScreens(nextScreens);
    setActiveScreenId(created.id);
    setSelectedUid(null);
  };

  const handleRemoveScreen = (screenId: string) => {
    if (screens.length <= 1) return;
    const nextScreens = removeScreen(screens, screenId);
    setScreens(nextScreens);
    if (activeScreenId === screenId) {
      setActiveScreenId(nextScreens[0].id);
      setSelectedUid(nextScreens[0].blocks[0]?.uid ?? null);
    }
  };

  const handleCopyShareLink = async () => {
    const hash = encodePlaygroundHash({
      viewport,
      activeScreenId: activeScreen.id,
      screens,
    });
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', hash);
      try {
        await navigator.clipboard.writeText(window.location.href);
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 1800);
      } catch {
        setCopiedShare(false);
      }
    }
  };

  const exportText = generatePlaygroundCode(blocks, exportFormat, customSpring);

  const handleCopyExport = async () => {
    try {
      await navigator.clipboard.writeText(exportText);
      setCopiedExport(true);
      setTimeout(() => setCopiedExport(false), 1500);
    } catch {
      setCopiedExport(false);
    }
  };

  const handleDownloadExport = () => {
    const meta = EXPORT_META[exportFormat];
    const safeName = activeScreen.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const filename = `generated-${safeName}.${meta.ext}`;
    const blob = new Blob([exportText], { type: meta.mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const screenTransition = TRANSITIONS[defaultTransition];
  const screenRecipe = resolveRecipe(defaultVisual, defaultMotion, defaultTransition, speed, customSpring);

  return (
    <div className="space-y-4">
      {/* Playground Action Bar */}
      <div className="shell-card px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        {/* Multi-Screen Switcher + Starters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="shell-segmented flex flex-wrap items-center gap-0.5" role="tablist" aria-label="Playground Screens">
            {screens.map((scr) => {
              const active = scr.id === activeScreen.id;
              return (
                <div key={scr.id} className="inline-flex items-center">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-active={active}
                    onClick={() => {
                      setActiveScreenId(scr.id);
                      setSelectedUid(scr.blocks[0]?.uid ?? null);
                    }}
                    className="shell-segmented-item px-2.5 py-1 text-xs"
                  >
                    {scr.name}
                  </button>
                  {screens.length > 1 && active && (
                    <button
                      type="button"
                      onClick={() => handleRemoveScreen(scr.id)}
                      aria-label={`Remove ${scr.name}`}
                      className="p-0.5 mr-1 rounded hover:bg-red-500/20 text-red-400"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })}
            <button
              type="button"
              onClick={handleAddScreen}
              aria-label="Add Screen"
              className="shell-segmented-item px-2 py-1 text-xs inline-flex items-center gap-1 hover:brightness-110"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              Add Screen
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['mobile-chat', 'desktop-settings', 'blank'] as TemplateId[]).map((tplId) => (
              <button
                key={tplId}
                type="button"
                onClick={() => handleLoadTemplate(tplId)}
                className="shell-btn-tonal px-2.5 py-1 text-[11px]"
              >
                {tplId === 'mobile-chat' ? 'Chat Tpl' : tplId === 'desktop-settings' ? 'Settings Tpl' : 'Blank'}
              </button>
            ))}
          </div>
        </div>

        {/* Viewport, Preview, Share & Export */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="shell-segmented flex items-center gap-0.5" role="group" aria-label="Canvas Viewport">
            <button
              type="button"
              data-active={viewport === 'mobile'}
              aria-pressed={viewport === 'mobile'}
              onClick={() => setViewport('mobile')}
              className="shell-segmented-item px-2.5 py-1 text-xs flex items-center gap-1"
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" /> Mobile
            </button>
            <button
              type="button"
              data-active={viewport === 'desktop'}
              aria-pressed={viewport === 'desktop'}
              onClick={() => setViewport('desktop')}
              className="shell-segmented-item px-2.5 py-1 text-xs flex items-center gap-1"
            >
              <Monitor className="h-3.5 w-3.5" aria-hidden="true" /> Desktop
            </button>
          </div>

          <button
            type="button"
            onClick={() => setPreviewMode((p) => !p)}
            className={`${previewMode ? 'shell-btn-tonal-active' : 'shell-btn-primary'} px-3.5 py-1.5 text-xs flex items-center gap-1.5`}
          >
            {previewMode ? <Edit3 className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />}
            {previewMode ? 'Back to Edit' : 'Live Preview'}
          </button>

          <button
            type="button"
            onClick={() => setReplayNonce((n) => n + 1)}
            className="shell-btn-tonal px-3 py-1.5 text-xs flex items-center gap-1"
            title="Replay all enter transitions"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Replay
          </button>

          <button
            type="button"
            onClick={handleCopyShareLink}
            aria-live="polite"
            className="shell-btn-tonal px-3 py-1.5 text-xs flex items-center gap-1.5"
          >
            {copiedShare ? <Check className="h-3.5 w-3.5 text-[#34d399]" aria-hidden="true" /> : <Link2 className="h-3.5 w-3.5" aria-hidden="true" />}
            {copiedShare ? 'Link Copied' : 'Copy Share Link'}
          </button>

          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="shell-btn-tonal px-3.5 py-1.5 text-xs flex items-center gap-1.5"
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" /> Export Screen
          </button>
        </div>
      </div>

      {/* 3-Column Builder Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Element Palette */}
        <div className="lg:col-span-3 shell-card p-4 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <span
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--sh-text-muted)' }}
            >
              Place Element
            </span>
            <span className="text-[10px] font-mono" style={{ color: 'var(--sh-text-muted)' }}>
              {PALETTE_ITEMS.length} blocks
            </span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
            {PALETTE_ITEMS.map((item) => (
              <button
                key={item.type}
                type="button"
                onClick={() => handleAdd(item.type)}
                style={{
                  background: 'var(--sh-surface-high)',
                  color: 'var(--sh-text)',
                  borderRadius: 'var(--sh-radius-nav)',
                }}
                className="w-full px-3 py-2 text-left text-xs flex items-center justify-between hover:brightness-110 transition min-w-0"
              >
                <span className="truncate">{item.label}</span>
                <Plus className="h-3.5 w-3.5 shrink-0 ml-1" style={{ color: 'var(--sh-primary)' }} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        {/* Center: Interactive 2-Column Multi-Screen Canvas Frame */}
        <div className="lg:col-span-6 shell-card p-4 sm:p-5 flex flex-col items-center min-h-[580px] min-w-0">
          <div className="mb-3 text-[11px] font-mono flex flex-wrap items-center justify-center gap-2" style={{ color: 'var(--sh-text-muted)' }}>
            <span>{activeScreen.name}</span>
            <span>·</span>
            <span>{viewport === 'mobile' ? 'Mobile Frame (390px)' : 'Desktop Frame (100%)'}</span>
            <span>·</span>
            <span>{previewMode ? 'Live Interactive Mode' : 'Drag handles to reorder · 2-col grid'}</span>
          </div>

          <div
            style={{
              background: 'var(--sh-surface-lowest)',
              border: '1px solid var(--sh-outline)',
              borderRadius: '28px',
            }}
            className={`w-full p-3.5 sm:p-4 shadow-2xl transition-all overflow-hidden ${
              viewport === 'mobile' ? 'max-w-[390px]' : 'max-w-full'
            }`}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeScreen.id}
                initial={screenTransition.initial}
                animate={screenTransition.animate}
                exit={screenTransition.exit}
                transition={screenRecipe.framerSnappy}
                className="grid grid-cols-2 gap-2.5"
              >
                {blocks.length === 0 ? (
                  <div className="col-span-2 py-24 text-center space-y-2">
                    <div className="text-sm font-medium" style={{ color: 'var(--sh-text)' }}>
                      {activeScreen.name} is empty
                    </div>
                    <p className="text-xs" style={{ color: 'var(--sh-text-muted)' }}>
                      Click any element on the left palette—or load a starter template above.
                    </p>
                  </div>
                ) : (
                  blocks.map((block, idx) => {
                    const isSelected = !previewMode && block.uid === selectedUid;
                    const isHalf = block.layoutWidth === 'half';
                    const isDragTarget = !previewMode && dragOverUid === block.uid && draggedUid !== block.uid;
                    const visual = LANGUAGES[block.visualId];
                    const motionLang = block.motionId === 'match' ? visual : LANGUAGES[block.motionId];

                    return (
                      <div
                        key={block.uid}
                        draggable={!previewMode}
                        onDragStart={(e) => {
                          setDraggedUid(block.uid);
                          e.dataTransfer.effectAllowed = 'move';
                          e.dataTransfer.setData('text/plain', block.uid);
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                          if (dragOverUid !== block.uid) setDragOverUid(block.uid);
                        }}
                        onDragLeave={() => {
                          if (dragOverUid === block.uid) setDragOverUid(null);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const fromUid = draggedUid || e.dataTransfer.getData('text/plain');
                          if (fromUid && fromUid !== block.uid) {
                            mutateBlocks((prev) => reorderBlocks(prev, fromUid, block.uid));
                          }
                          setDraggedUid(null);
                          setDragOverUid(null);
                        }}
                        onDragEnd={() => {
                          setDraggedUid(null);
                          setDragOverUid(null);
                        }}
                        onClick={() => {
                          if (!previewMode) setSelectedUid(block.uid);
                        }}
                        style={
                          isDragTarget
                            ? {
                                outline: '2px dashed var(--sh-primary)',
                                background: 'rgba(168, 199, 250, 0.08)',
                                borderRadius: '16px',
                              }
                            : isSelected
                            ? {
                                outline: '2px solid var(--sh-primary)',
                                background: 'var(--sh-surface-low)',
                                borderRadius: '16px',
                              }
                            : undefined
                        }
                        className={`${isHalf ? 'col-span-1' : 'col-span-2'} relative rounded-2xl transition-all min-w-0 ${
                          previewMode ? '' : 'p-2 cursor-pointer hover:bg-white/[0.03]'
                        }`}
                      >
                        {!previewMode && (
                          <div
                            className="flex items-center justify-between gap-1 mb-1.5 text-[10px] font-mono min-w-0"
                            style={{ color: 'var(--sh-text-muted)' }}
                          >
                            <div className="flex items-center gap-1 min-w-0">
                              <GripVertical
                                className="h-3 w-3 shrink-0 cursor-grab opacity-60"
                                aria-hidden="true"
                              />
                              <span className="truncate">
                                {idx + 1}. {isHalf ? '[½] ' : ''}{visual.shortName}
                              </span>
                            </div>
                            <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() =>
                                  mutateBlocks((prev) =>
                                    updateBlock(prev, block.uid, {
                                      layoutWidth: isHalf ? 'full' : 'half',
                                    })
                                  )
                                }
                                className="p-0.5 rounded hover:bg-white/10"
                                title={isHalf ? 'Switch to full width' : 'Switch to half width (2-col)'}
                                aria-label={`Toggle width for ${block.label}`}
                              >
                                <Columns2 className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => mutateBlocks((prev) => moveBlock(prev, block.uid, 'up'))}
                                className="p-0.5 rounded hover:bg-white/10"
                                title="Move up"
                                aria-label={`Move ${block.label} up`}
                              >
                                <ArrowUp className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => mutateBlocks((prev) => moveBlock(prev, block.uid, 'down'))}
                                className="p-0.5 rounded hover:bg-white/10"
                                title="Move down"
                                aria-label={`Move ${block.label} down`}
                              >
                                <ArrowDown className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => mutateBlocks((prev) => duplicateBlock(prev, block.uid))}
                                className="p-0.5 rounded hover:bg-white/10"
                                title="Duplicate"
                                aria-label={`Duplicate ${block.label}`}
                              >
                                <Copy className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  mutateBlocks((prev) => removeBlock(prev, block.uid));
                                  if (selectedUid === block.uid) setSelectedUid(null);
                                }}
                                className="p-0.5 rounded hover:bg-red-500/20 text-red-400"
                                title="Remove"
                                aria-label={`Remove ${block.label}`}
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        )}

                        {!previewMode && !isHalf && (
                          <span className="sr-only">{motionLang.shortName} {TRANSITIONS[block.transitionId].label}</span>
                        )}

                        <PlacedBlockView
                          block={block}
                          speed={speed}
                          replayNonce={replayNonce}
                          customSpring={customSpring}
                        />
                      </div>
                    );
                  })
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Element Inspector + Global Mix-and-Match */}
        <div className="lg:col-span-3 space-y-4">
          {selectedBlock ? (
            <div className="shell-card p-4 space-y-3">
              <div
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--sh-primary)' }}
              >
                Element Inspector
              </div>

              <label className="block">
                <span className="block text-[10px] uppercase tracking-wider mb-1" style={{ color: 'var(--sh-text-muted)' }}>
                  Label / Title
                </span>
                <input
                  type="text"
                  value={selectedBlock.label}
                  onChange={(e) =>
                    mutateBlocks((prev) => updateBlock(prev, selectedBlock.uid, { label: e.target.value }))
                  }
                  className="shell-input w-full px-3 py-2 text-xs"
                />
              </label>

              <div>
                <span className="block text-[10px] uppercase tracking-wider mb-1" style={{ color: 'var(--sh-text-muted)' }}>
                  Column Width
                </span>
                <div className="shell-segmented grid grid-cols-2 gap-0.5" role="group" aria-label="Column Width">
                  <button
                    type="button"
                    data-active={(selectedBlock.layoutWidth ?? 'full') === 'full'}
                    aria-pressed={(selectedBlock.layoutWidth ?? 'full') === 'full'}
                    onClick={() =>
                      mutateBlocks((prev) => updateBlock(prev, selectedBlock.uid, { layoutWidth: 'full' }))
                    }
                    className="shell-segmented-item py-1 text-xs"
                  >
                    Full (1 col)
                  </button>
                  <button
                    type="button"
                    data-active={selectedBlock.layoutWidth === 'half'}
                    aria-pressed={selectedBlock.layoutWidth === 'half'}
                    onClick={() =>
                      mutateBlocks((prev) => updateBlock(prev, selectedBlock.uid, { layoutWidth: 'half' }))
                    }
                    className="shell-segmented-item py-1 text-xs"
                  >
                    Half (2 col)
                  </button>
                </div>
              </div>

              <label className="block">
                <span className="block text-[10px] uppercase tracking-wider mb-1" style={{ color: 'var(--sh-text-muted)' }}>
                  Visual Style
                </span>
                <select
                  value={selectedBlock.visualId}
                  onChange={(e) =>
                    mutateBlocks((prev) =>
                      updateBlock(prev, selectedBlock.uid, { visualId: e.target.value as LanguageId })
                    )
                  }
                  className="shell-input w-full px-3 py-2 text-xs"
                >
                  {LANGUAGE_ORDER.map((id) => (
                    <option key={id} value={id}>
                      {LANGUAGES[id].name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="block text-[10px] uppercase tracking-wider mb-1" style={{ color: 'var(--sh-text-muted)' }}>
                  Motion Physics
                </span>
                <select
                  value={selectedBlock.motionId}
                  onChange={(e) =>
                    mutateBlocks((prev) =>
                      updateBlock(prev, selectedBlock.uid, {
                        motionId: e.target.value as MotionOverrideId,
                      })
                    )
                  }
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
                <span className="block text-[10px] uppercase tracking-wider mb-1" style={{ color: 'var(--sh-text-muted)' }}>
                  Transition Preset
                </span>
                <select
                  value={selectedBlock.transitionId}
                  onChange={(e) => {
                    mutateBlocks((prev) =>
                      updateBlock(prev, selectedBlock.uid, {
                        transitionId: e.target.value as TransitionId,
                      })
                    );
                    setReplayNonce((n) => n + 1);
                  }}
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
          ) : (
            <div className="shell-card p-4 text-xs" style={{ color: 'var(--sh-text-muted)' }}>
              Select any placed element on the canvas to customize its width, Visual Style, Motion Physics, and Transition independently.
            </div>
          )}

          {/* Screen-Wide Apply Defaults */}
          <div className="shell-card p-4 space-y-2.5">
            <div
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--sh-text-muted)' }}
            >
              Whole-Screen Defaults
            </div>
            <select
              value={defaultVisual}
              onChange={(e) => setDefaultVisual(e.target.value as LanguageId)}
              aria-label="Default Visual Style"
              className="shell-input w-full px-3 py-2 text-xs"
            >
              {LANGUAGE_ORDER.map((id) => (
                <option key={id} value={id}>
                  Visual: {LANGUAGES[id].shortName}
                </option>
              ))}
            </select>
            <select
              value={defaultMotion}
              onChange={(e) => setDefaultMotion(e.target.value as MotionOverrideId)}
              aria-label="Default Motion Physics"
              className="shell-input w-full px-3 py-2 text-xs"
            >
              <option value="match">Motion: Match Visual</option>
              {LANGUAGE_ORDER.map((id) => (
                <option key={id} value={id}>
                  Motion: {LANGUAGES[id].shortName}
                </option>
              ))}
            </select>
            <select
              value={defaultTransition}
              onChange={(e) => setDefaultTransition(e.target.value as TransitionId)}
              aria-label="Default Transition"
              className="shell-input w-full px-3 py-2 text-xs"
            >
              {TRANSITION_ORDER.map((id) => (
                <option key={id} value={id}>
                  Transition: {TRANSITIONS[id].label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                mutateBlocks((prev) =>
                  applyPresetToAll(prev, defaultVisual, defaultMotion, defaultTransition)
                );
                setReplayNonce((n) => n + 1);
              }}
              className="shell-btn-primary w-full py-2 text-xs"
            >
              Apply to All Elements ({blocks.length})
            </button>
          </div>
        </div>
      </div>

      {/* Full-Screen Code Export Modal */}
      <AnimatePresence>
        {exportOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExportOpen(false)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Export Assembled Screen"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="shell-card w-full max-w-3xl overflow-hidden shadow-2xl"
            >
              <div
                className="px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-2"
                style={{ borderBottom: '1px solid var(--sh-divider)' }}
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-sm font-semibold" style={{ color: 'var(--sh-text)' }}>
                    Export {activeScreen.name}
                  </span>
                  <div className="shell-segmented flex flex-wrap gap-0.5" role="tablist" aria-label="Export format">
                    {(['compose', 'swiftui', 'web', 'json'] as PlaygroundExportPlatform[]).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        role="tab"
                        aria-selected={exportFormat === fmt}
                        data-active={exportFormat === fmt}
                        onClick={() => setExportFormat(fmt)}
                        className="shell-segmented-item px-2.5 py-0.5 text-xs font-mono"
                      >
                        {EXPORT_META[fmt].label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadExport}
                    className="shell-btn-tonal px-3 py-1.5 text-xs flex items-center gap-1"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    .{EXPORT_META[exportFormat].ext}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyExport}
                    aria-live="polite"
                    className="shell-btn-primary px-3.5 py-1.5 text-xs flex items-center gap-1"
                  >
                    {copiedExport ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                    {copiedExport ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setExportOpen(false)}
                    aria-label="Close export dialog"
                    className="p-1.5 rounded-full hover:bg-white/10"
                    style={{ color: 'var(--sh-text-muted)' }}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <pre
                className="p-4 max-h-[60vh] overflow-auto text-[11px] leading-relaxed font-mono"
                style={{ background: 'var(--sh-surface-lowest)', color: 'var(--sh-text)' }}
              >
                <code>{exportText}</code>
              </pre>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
