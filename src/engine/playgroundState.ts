import type {
  LanguageId,
  MotionOverrideId,
  PlaygroundBlock,
  PlaygroundBlockType,
  TransitionId,
} from '../types/designSystem';

export interface PaletteDef {
  type: PlaygroundBlockType;
  label: string;
  defaultTitle: string;
  defaultSubtitle?: string;
}

export const PALETTE_ITEMS: PaletteDef[] = [
  { type: 'top-bar', label: 'Top App Bar', defaultTitle: 'TeleFluid', defaultSubtitle: 'Online · 120Hz' },
  { type: 'search-bar', label: 'Search Bar', defaultTitle: 'Search messages, channels…' },
  { type: 'segmented-tabs', label: 'Segmented Tabs', defaultTitle: 'Chats / Media / Saved' },
  { type: 'hero-card', label: 'Expandable Card', defaultTitle: 'Design System Preview', defaultSubtitle: 'Tap to expand container morph' },
  { type: 'toggle-row', label: 'Toggle Setting Row', defaultTitle: 'Fluid Spring Physics', defaultSubtitle: 'Continuous 1:1 gesture motion' },
  { type: 'button-group', label: 'Action Buttons', defaultTitle: 'Apply Recipe', defaultSubtitle: 'Secondary' },
  { type: 'swipe-row', label: 'Swipeable List Row', defaultTitle: 'Design Review · Alex', defaultSubtitle: 'Drag right to archive' },
  { type: 'accordion', label: 'Accordion Section', defaultTitle: 'Advanced Motion Spec', defaultSubtitle: 'Inspect damping & transition curves' },
  { type: 'popover', label: 'Popover Menu', defaultTitle: 'Quick Actions' },
  { type: 'bottom-sheet', label: 'Bottom Sheet Trigger', defaultTitle: 'Open Action Sheet' },
  { type: 'toast', label: 'Toast Banner', defaultTitle: 'Exported to Drive' },
  { type: 'fab', label: 'Floating Action Button', defaultTitle: 'Compose' },
];

let uidCounter = 1;
export function createBlock(
  type: PlaygroundBlockType,
  visualId: LanguageId,
  motionId: MotionOverrideId,
  transitionId: TransitionId
): PlaygroundBlock {
  const def = PALETTE_ITEMS.find((p) => p.type === type) ?? PALETTE_ITEMS[0];
  uidCounter += 1;
  return {
    uid: `blk_${Date.now().toString(36)}_${uidCounter}`,
    type,
    label: def.defaultTitle,
    subtitle: def.defaultSubtitle,
    visualId,
    motionId,
    transitionId,
  };
}

export function moveBlock(
  blocks: PlaygroundBlock[],
  uid: string,
  direction: 'up' | 'down'
): PlaygroundBlock[] {
  const idx = blocks.findIndex((b) => b.uid === uid);
  if (idx === -1) return blocks;
  const target = direction === 'up' ? idx - 1 : idx + 1;
  if (target < 0 || target >= blocks.length) return blocks;
  const next = [...blocks];
  const [item] = next.splice(idx, 1);
  next.splice(target, 0, item);
  return next;
}

export function duplicateBlock(blocks: PlaygroundBlock[], uid: string): PlaygroundBlock[] {
  const idx = blocks.findIndex((b) => b.uid === uid);
  if (idx === -1) return blocks;
  uidCounter += 1;
  const copy: PlaygroundBlock = {
    ...blocks[idx],
    uid: `blk_${Date.now().toString(36)}_${uidCounter}`,
  };
  const next = [...blocks];
  next.splice(idx + 1, 0, copy);
  return next;
}

export function removeBlock(blocks: PlaygroundBlock[], uid: string): PlaygroundBlock[] {
  return blocks.filter((b) => b.uid !== uid);
}

export function updateBlock(
  blocks: PlaygroundBlock[],
  uid: string,
  patch: Partial<Omit<PlaygroundBlock, 'uid'>>
): PlaygroundBlock[] {
  return blocks.map((b) => (b.uid === uid ? { ...b, ...patch } : b));
}

export function applyPresetToAll(
  blocks: PlaygroundBlock[],
  visualId: LanguageId,
  motionId: MotionOverrideId,
  transitionId: TransitionId
): PlaygroundBlock[] {
  return blocks.map((b) => ({ ...b, visualId, motionId, transitionId }));
}

export type TemplateId = 'mobile-chat' | 'desktop-settings' | 'blank';

export const STARTER_TEMPLATES: Record<
  TemplateId,
  { name: string; viewport: 'mobile' | 'desktop'; blocks: PlaygroundBlock[] }
> = {
  'mobile-chat': {
    name: 'Mobile Chat (M3E + Apple Motion)',
    viewport: 'mobile',
    blocks: [
      { uid: 'tpl_1', type: 'top-bar', label: 'TeleFluid', subtitle: 'M3E Surface · Apple Spring', visualId: 'material-3e', motionId: 'apple-hig', transitionId: 'fade-scale' },
      { uid: 'tpl_2', type: 'search-bar', label: 'Search chats & media…', visualId: 'material-3e', motionId: 'apple-hig', transitionId: 'fade-scale' },
      { uid: 'tpl_3', type: 'segmented-tabs', label: 'All / Unread / Channels', visualId: 'material-3e', motionId: 'apple-hig', transitionId: 'slide-push' },
      { uid: 'tpl_4', type: 'swipe-row', label: 'Design Engineering', subtitle: 'Swipe right to archive', visualId: 'material-3e', motionId: 'apple-hig', transitionId: 'stagger-cascade' },
      { uid: 'tpl_5', type: 'hero-card', label: 'Release v2.4 Notes', subtitle: 'Tap to morph container', visualId: 'material-3e', motionId: 'material-3e', transitionId: 'container-morph' },
      { uid: 'tpl_6', type: 'fab', label: 'New Chat', visualId: 'material-3e', motionId: 'material-3e', transitionId: 'sheet-rise' },
    ],
  },
  'desktop-settings': {
    name: 'Desktop Settings (GNOME Zero-Bounce)',
    viewport: 'desktop',
    blocks: [
      { uid: 'tpl_d1', type: 'top-bar', label: 'System Preferences', subtitle: 'GNOME GTK4 / Libadwaita', visualId: 'gnome-gtk', motionId: 'match', transitionId: 'fade-scale' },
      { uid: 'tpl_d2', type: 'segmented-tabs', label: 'Appearance / Motion / Shortcuts', visualId: 'gnome-gtk', motionId: 'match', transitionId: 'fade-scale' },
      { uid: 'tpl_d3', type: 'toggle-row', label: 'Zero-Bounce Desktop Popovers', subtitle: 'Critically damped AdwSpringAnimation', visualId: 'gnome-gtk', motionId: 'match', transitionId: 'fade-scale' },
      { uid: 'tpl_d4', type: 'popover', label: 'Quick Menu (Outside-Click Dismiss)', visualId: 'gnome-gtk', motionId: 'match', transitionId: 'fade-scale' },
      { uid: 'tpl_d5', type: 'button-group', label: 'Save Preferences', subtitle: 'Reset', visualId: 'gnome-gtk', motionId: 'match', transitionId: 'fade-scale' },
    ],
  },
  blank: {
    name: 'Blank Canvas',
    viewport: 'mobile',
    blocks: [],
  },
};
