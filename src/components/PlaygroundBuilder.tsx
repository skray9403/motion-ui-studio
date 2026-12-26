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
  Layers,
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
  LanguageId,
  MotionOverrideId,
  PlaygroundBlock,
  PlaygroundExportFormat,
  PlaygroundLayoutWidth,
  PlaygroundScreen,
  SpeedFactor,
  TransitionId,
} from '../types/designSystem';
import { LANGUAGE_ORDER, LANGUAGES, resolveRecipe } from '../data/languages';
import { TRANSITION_ORDER, TRANSITIONS } from '../data/transitions';
import { generatePlaygroundExport } from '../data/codeSnippets';
import {
  applyPresetToAll,
  createBlock,
  createScreen,
  decodePlaygroundHash,
  duplicateBlock,
  encodePlaygroundHash,
  moveBlock,
  PALETTE_ITEMS,
  removeBlock,
  reorderBlocks,
  STARTER_TEMPLATES,
  type TemplateId,
  updateBlock,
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
}

const PlacedBlockView: React.FC<{
  block: PlaygroundBlock;
  speed: SpeedFactor;
  replayNonce: number;
}> = ({ block, speed, replayNonce }) => {
  const recipe = resolveRecipe(block.visualId, block.motionId, block.transitionId, speed);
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
            className="w-full px-3.5 py-2.5 flex items-center justify-between"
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
            <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: tokens.accent }} />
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
            className="w-full px-3.5 py-2 flex items-center gap-2 text-xs"
          >
            <Search className="h-3.5 w-3.5 shrink-0" style={{ color: tokens.surfaceMuted }} aria-hidden="true" />
            <span className="truncate" style={{ color: tokens.surfaceMuted }}>
              {block.label}
            </span>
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
            className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2"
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
      className="w-full flex justify-center"
    >
      {renderContent()}
    </motion.div>
  );
};

function buildInitialScreens(tplId: TemplateId): PlaygroundScreen[] {
  const tpl = STARTER_TEMPLATES[tplId];
  const ts = Date.now();
  const primary = tpl.blocks.map((b, i) => ({ ...b, uid: `${b.uid}_${ts}_${i}` }));
  const screens: PlaygroundScreen[] = [{ id: `scr_1_${ts}`, name: 'Screen 1', blocks: primary }];
  if (tpl.secondaryBlocks && tpl.secondaryBlocks.length > 0) {
    const secondary = tpl.secondaryBlocks.map((b, i) => ({ ...b, uid: `${b.uid}_${ts}_s${i}` }));
    screens.push({ id: `scr_2_${ts}`, name: 'Screen 2', blocks: secondary });
  }
  return screens;
}

const EXPORT_EXT: Record<PlaygroundExportFormat, string> = {
  compose: 'kt',
  swiftui: 'swift',
  web: 'tsx',
  json: 'json',
};

export const PlaygroundBuilder: React.FC<PlaygroundBuilderProps> = ({ speed }) => {
  const initialShared = typeof window !== 'undefined' ? decodePlaygroundHash(window.location.hash) : null;

  const [screens, setScreens] = useState<PlaygroundScreen[]>(() =>
    initialShared ? initialShared.screens : buildInitialScreens('mobile-chat')
  );
  const [activeScreenIdx, setActiveScreenIdx] = useState<number>(() =>
    initialShared ? initialShared.activeScreenIndex : 0
  );
  const [screenTransition, setScreenTransition] = useState<TransitionId>(() =>
    initialShared ? initialShared.screenTransition : 'slide-push'
  );
  const [selectedUid, setSelectedUid] = useState<string | null>(() => {
    const firstScreens = initialShared ? initialShared.screens : buildInitialScreens('mobile-chat');
    return firstScreens[initialShared ? initialShared.activeScreenIndex : 0]?.blocks[0]?.uid ?? null;
  });
  const [viewport, setViewport] = useState<'mobile' | 'desktop'>(() =>
    initialShared ? initialShared.viewport : 'mobile'
  );
  const [previewMode, setPreviewMode] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  const [defaultVisual, setDefaultVisual] = useState<LanguageId>('material-3e');
  const [defaultMotion, setDefaultMotion] = useState<MotionOverrideId>('apple-hig');
  const [defaultTransition, setDefaultTransition] = useState<TransitionId>('fade-scale');

  const [exportOpen, setExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<PlaygroundExportFormat>('compose');
  const [copiedExport, setCopiedExport] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const activeScreen = screens[activeScreenIdx] ?? screens[0];
  const blocks = activeScreen?.blocks ?? [];
  const selectedBlock = blocks.find((b) => b.uid === selectedUid) ?? null;

  useEffect(() => {
    if (!exportOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExportOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exportOpen]);

  const setBlocks = (updater: (prev: PlaygroundBlock[]) => PlaygroundBlock[]) => {
    setScreens((prevScreens) =>
      prevScreens.map((scr, idx) =>
        idx === activeScreenIdx ? { ...scr, blocks: updater(scr.blocks) } : scr
      )
    );
  };

  const handleAdd = (type: PlaygroundBlock['type']) => {
    const next = createBlock(type, defaultVisual, defaultMotion, defaultTransition, 'full');
    setBlocks((prev) => [...prev, next]);
    setSelectedUid(next.uid);
    setPreviewMode(false);
  };

  const handleLoadTemplate = (tplId: TemplateId) => {
    const tpl = STARTER_TEMPLATES[tplId];
    const nextScreens = buildInitialScreens(tplId);
    setScreens(nextScreens);
    setActiveScreenIdx(0);
    setViewport(tpl.viewport);
    setSelectedUid(nextScreens[0]?.blocks[0]?.uid ?? null);
    setReplayNonce((n) => n + 1);
  };

  const handleAddScreen = () => {
    const next = createScreen(`Screen ${screens.length + 1}`, [
      createBlock('top-bar', defaultVisual, defaultMotion, defaultTransition, 'full'),
    ]);
    setScreens((prev) => [...prev, next]);
    setActiveScreenIdx(screens.length);
    setSelectedUid(next.blocks[0]?.uid ?? null);
  };

  const handleDeleteScreen = (idx: number) => {
    if (screens.length <= 1) return;
    const nextScreens = screens.filter((_, i) => i !== idx);
    const nextIdx = Math.min(activeScreenIdx, nextScreens.length - 1);
    setScreens(nextScreens);
    setActiveScreenIdx(nextIdx);
    setSelectedUid(nextScreens[nextIdx]?.blocks[0]?.uid ?? null);
  };

  const handleShareLink = async () => {
    const hash = encodePlaygroundHash({
      v: 2,
      viewport,
      screenTransition,
      activeScreenIndex: activeScreenIdx,
      screens,
    });
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', hash);
      const fullUrl = `${window.location.origin}${window.location.pathname}${hash}`;
      try {
        await navigator.clipboard.writeText(fullUrl);
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 1800);
      } catch {
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 1800);
      }
    }
  };

  const exportText = generatePlaygroundExport(blocks, exportFormat, activeScreen?.name ?? 'AssembledScreen');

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
    const ext = EXPORT_EXT[exportFormat];
    const filename = `${(activeScreen?.name ?? 'screen').toLowerCase().replace(/\s+/g, '-')}.${ext}`;
    const blob = new Blob([exportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const screenTr = TRANSITIONS[screenTransition];

  return (
    <div className="space-y-4">
      {/* Playground Action Bar */}
      <div className="shell-card px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold" style={{ color: 'var(--sh-text)' }}>
            Starter:
          </span>
          {(['mobile-chat', 'desktop-settings', 'blank'] as TemplateId[]).map((tplId) => (
            <button
              key={tplId}
              type="button"
              onClick={() => handleLoadTemplate(tplId)}
              className="shell-btn-tonal px-3 py-1.5 text-[11px]"
            >
              {STARTER_TEMPLATES[tplId].name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="shell-segmented flex items-center gap-0.5" role="group" aria-label="Viewport size">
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
            aria-pressed={previewMode}
            className={`${previewMode ? 'shell-btn-tonal-active' : 'shell-btn-primary'} px-4 py-1.5 text-xs flex items-center gap-1.5`}
          >
            {previewMode ? (
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            )}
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
            onClick={handleShareLink}
            className="shell-btn-tonal px-3 py-1.5 text-xs flex items-center gap-1.5"
            title="Copy shareable URL with your assembled screens"
          >
            {copiedShare ? (
              <Check className="h-3.5 w-3.5 text-[#34d399]" aria-hidden="true" />
            ) : (
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {copiedShare ? 'Link Copied' : 'Share'}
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

      {/* Multi-Screen Transition Strip */}
      <div className="shell-card px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Playground screens">
          <span
            className="text-[11px] font-semibold uppercase tracking-wider mr-1 inline-flex items-center gap-1"
            style={{ color: 'var(--sh-text-muted)' }}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" /> Screens:
          </span>
          {screens.map((scr, idx) => (
            <div key={scr.id} className="inline-flex items-center gap-0.5">
              <button
                type="button"
                role="tab"
                aria-selected={idx === activeScreenIdx}
                onClick={() => {
                  setActiveScreenIdx(idx);
                  setSelectedUid(scr.blocks[0]?.uid ?? null);
                }}
                className={`${idx === activeScreenIdx ? 'shell-btn-primary' : 'shell-btn-tonal'} px-3 py-1 text-xs`}
              >
                {scr.name} ({scr.blocks.length})
              </button>
              {screens.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleDeleteScreen(idx)}
                  className="p-1 rounded-full hover:bg-red-500/20 text-red-400"
                  aria-label={`Remove ${scr.name}`}
                  title={`Remove ${scr.name}`}
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={handleAddScreen}
            className="shell-btn-tonal px-2.5 py-1 text-xs inline-flex items-center gap-1"
          >
            <Plus className="h-3 w-3" aria-hidden="true" /> Add Screen
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs">
          <span className="text-[11px] font-medium" style={{ color: 'var(--sh-text-muted)' }}>
            Screen Transition:
          </span>
          <select
            value={screenTransition}
            onChange={(e) => setScreenTransition(e.target.value as TransitionId)}
            aria-label="Screen-to-Screen Transition"
            className="shell-input px-2.5 py-1 text-xs"
          >
            {TRANSITION_ORDER.map((id) => (
              <option key={id} value={id}>
                {TRANSITIONS[id].label}
              </option>
            ))}
          </select>
        </label>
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
                className="w-full px-3.5 py-2 text-left text-xs flex items-center justify-between hover:brightness-110 transition"
              >
                <span className="truncate">{item.label}</span>
                <Plus className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--sh-primary)' }} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        {/* Center: Interactive Canvas Frame */}
        <div className="lg:col-span-6 shell-card p-5 flex flex-col items-center min-h-[580px]">
          <div
            className="mb-3 text-[11px] font-mono flex flex-wrap items-center justify-center gap-2"
            style={{ color: 'var(--sh-text-muted)' }}
          >
            <span>{activeScreen?.name}</span>
            <span>·</span>
            <span>{viewport === 'mobile' ? 'Mobile Frame (390px)' : 'Desktop Frame (100%)'}</span>
            <span>·</span>
            <span>{previewMode ? 'Live Interactive Mode' : 'Drag handle to reorder · Click to inspect'}</span>
          </div>

          <div
            style={{
              background: 'var(--sh-surface-lowest)',
              border: '1px solid var(--sh-outline)',
              borderRadius: '28px',
            }}
            className={`w-full p-4 shadow-2xl transition-all overflow-hidden ${
              viewport === 'mobile' ? 'max-w-[390px]' : 'max-w-full'
            }`}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeScreen?.id}
                initial={screenTr.initial}
                animate={screenTr.animate}
                exit={screenTr.exit}
                transition={
                  screenTr.forceLinear
                    ? { type: 'tween', duration: 0.1 / speed, ease: 'linear' }
                    : { type: 'spring', stiffness: 420 / (1 / speed) ** 2, damping: 32 / (1 / speed) }
                }
                className="grid grid-cols-2 gap-3"
              >
                {blocks.length === 0 ? (
                  <div className="col-span-2 py-24 text-center space-y-2">
                    <div className="text-sm font-medium" style={{ color: 'var(--sh-text)' }}>
                      Canvas is empty
                    </div>
                    <p className="text-xs" style={{ color: 'var(--sh-text-muted)' }}>
                      Click any element on the left palette—or pick a Starter above—to assemble your UI/UX.
                    </p>
                  </div>
                ) : (
                  blocks.map((block, idx) => {
                    const isSelected = !previewMode && block.uid === selectedUid;
                    const isHalf = block.layoutWidth === 'half';
                    const visual = LANGUAGES[block.visualId];
                    const motionLang = block.motionId === 'match' ? visual : LANGUAGES[block.motionId];

                    return (
                      <div
                        key={block.uid}
                        draggable={!previewMode}
                        onDragStart={() => setDragIdx(idx)}
                        onDragOver={(e) => {
                          if (!previewMode) {
                            e.preventDefault();
                            setDragOverIdx(idx);
                          }
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (dragIdx !== null && dragIdx !== idx) {
                            setBlocks((prev) => reorderBlocks(prev, dragIdx, idx));
                          }
                          setDragIdx(null);
                          setDragOverIdx(null);
                        }}
                        onDragEnd={() => {
                          setDragIdx(null);
                          setDragOverIdx(null);
                        }}
                        onClick={() => {
                          if (!previewMode) setSelectedUid(block.uid);
                        }}
                        style={
                          isSelected
                            ? {
                                outline: '2px solid var(--sh-primary)',
                                background: 'var(--sh-surface-low)',
                                borderRadius: '16px',
                              }
                            : dragOverIdx === idx && dragIdx !== idx
                            ? {
                                outline: '2px dashed var(--sh-primary)',
                                borderRadius: '16px',
                              }
                            : undefined
                        }
                        className={`${isHalf ? 'col-span-1' : 'col-span-2'} relative rounded-2xl transition-all ${
                          previewMode ? '' : 'p-2 cursor-pointer hover:bg-white/[0.03]'
                        }`}
                      >
                        {!previewMode && (
                          <div
                            className="flex items-center justify-between gap-1.5 mb-1.5 text-[10px] font-mono"
                            style={{ color: 'var(--sh-text-muted)' }}
                          >
                            <span className="truncate inline-flex items-center gap-1">
                              <GripVertical className="h-3 w-3 shrink-0 cursor-grab" aria-hidden="true" />
                              {idx + 1}. {visual.shortName} + {motionLang.shortName}
                            </span>
                            <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() =>
                                  setBlocks((prev) =>
                                    updateBlock(prev, block.uid, {
                                      layoutWidth: isHalf ? 'full' : 'half',
                                    })
                                  )
                                }
                                className="p-0.5 rounded hover:bg-white/10"
                                style={{ color: isHalf ? 'var(--sh-primary)' : undefined }}
                                title={isHalf ? 'Expand to full width' : 'Shrink to half width (2-col)'}
                                aria-label={isHalf ? 'Full width' : 'Half width'}
                              >
                                <Columns2 className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setBlocks((prev) => moveBlock(prev, block.uid, 'up'))}
                                className="p-0.5 rounded hover:bg-white/10"
                                title="Move up"
                                aria-label="Move block up"
                              >
                                <ArrowUp className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setBlocks((prev) => moveBlock(prev, block.uid, 'down'))}
                                className="p-0.5 rounded hover:bg-white/10"
                                title="Move down"
                                aria-label="Move block down"
                              >
                                <ArrowDown className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setBlocks((prev) => duplicateBlock(prev, block.uid))}
                                className="p-0.5 rounded hover:bg-white/10"
                                title="Duplicate"
                                aria-label="Duplicate block"
                              >
                                <Copy className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setBlocks((prev) => removeBlock(prev, block.uid));
                                  if (selectedUid === block.uid) setSelectedUid(null);
                                }}
                                className="p-0.5 rounded hover:bg-red-500/20 text-red-400"
                                title="Remove"
                                aria-label="Remove block"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        )}

                        <PlacedBlockView block={block} speed={speed} replayNonce={replayNonce} />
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
                    setBlocks((prev) => updateBlock(prev, selectedBlock.uid, { label: e.target.value }))
                  }
                  className="shell-input w-full px-3 py-2 text-xs"
                />
              </label>

              <div>
                <span className="block text-[10px] uppercase tracking-wider mb-1" style={{ color: 'var(--sh-text-muted)' }}>
                  Grid Span
                </span>
                <div className="shell-segmented grid grid-cols-2 gap-0.5" role="group" aria-label="Block width">
                  {(['full', 'half'] as PlaygroundLayoutWidth[]).map((w) => {
                    const active = (selectedBlock.layoutWidth ?? 'full') === w;
                    return (
                      <button
                        key={w}
                        type="button"
                        data-active={active}
                        aria-pressed={active}
                        onClick={() =>
                          setBlocks((prev) => updateBlock(prev, selectedBlock.uid, { layoutWidth: w }))
                        }
                        className="shell-segmented-item py-1 text-xs"
                      >
                        {w === 'full' ? 'Full (1 Col)' : 'Half (2 Col)'}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="block">
                <span className="block text-[10px] uppercase tracking-wider mb-1" style={{ color: 'var(--sh-text-muted)' }}>
                  Visual Style
                </span>
                <select
                  value={selectedBlock.visualId}
                  onChange={(e) =>
                    setBlocks((prev) =>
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
                    setBlocks((prev) =>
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
                    setBlocks((prev) =>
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
              Select any placed element on the canvas to customize its Visual Style, Motion Physics, Grid Span, and Transition independently.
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
                setBlocks((prev) =>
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

      {/* Export Screen Modal */}
      <AnimatePresence>
        {exportOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Export Assembled Screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExportOpen(false)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="shell-card w-full max-w-2xl overflow-hidden shadow-2xl"
            >
              <div
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2"
                style={{ borderBottom: '1px solid var(--sh-divider)' }}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm font-semibold" style={{ color: 'var(--sh-text)' }}>
                    Export {activeScreen?.name}
                  </span>
                  <div className="shell-segmented flex gap-0.5" role="tablist" aria-label="Export format">
                    {(['compose', 'swiftui', 'web', 'json'] as PlaygroundExportFormat[]).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        role="tab"
                        aria-selected={exportFormat === fmt}
                        data-active={exportFormat === fmt}
                        onClick={() => setExportFormat(fmt)}
                        className="shell-segmented-item px-2.5 py-0.5 text-xs font-mono"
                      >
                        {fmt.toUpperCase()}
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
                    .{EXPORT_EXT[exportFormat]}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyExport}
                    className="shell-btn-primary px-3.5 py-1.5 text-xs flex items-center gap-1"
                  >
                    {copiedExport ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {copiedExport ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setExportOpen(false)}
                    aria-label="Close export modal"
                    className="p-1.5 rounded-full hover:bg-white/10"
                    style={{ color: 'var(--sh-text-muted)' }}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <pre
                className="p-4 max-h-[60vh] overflow-auto text-[11px] font-mono"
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
