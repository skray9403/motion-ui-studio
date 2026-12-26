import type {
  LanguageId,
  MotionOverrideId,
  PlaygroundBlock,
  PlaygroundBlockType,
  PlaygroundLayoutWidth,
  PlaygroundScreen,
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
  transitionId: TransitionId,
  layoutWidth: PlaygroundLayoutWidth = 'full'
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
    layoutWidth,
  };
}

export function createScreen(name: string, blocks: PlaygroundBlock[] = []): PlaygroundScreen {
  uidCounter += 1;
  return {
    id: `scr_${Date.now().toString(36)}_${uidCounter}`,
    name,
    blocks,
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
  return reorderBlocks(blocks, idx, target);
}

export function reorderBlocks(
  blocks: PlaygroundBlock[],
  fromIndex: number,
  toIndex: number
): PlaygroundBlock[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= blocks.length ||
    toIndex >= blocks.length ||
    fromIndex === toIndex
  ) {
    return blocks;
  }
  const next = [...blocks];
  const [item] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, item);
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
  { name: string; viewport: 'mobile' | 'desktop'; blocks: PlaygroundBlock[]; secondaryBlocks?: PlaygroundBlock[] }
> = {
  'mobile-chat': {
    name: 'Mobile Chat (M3E + Apple Motion)',
    viewport: 'mobile',
    blocks: [
      { uid: 'tpl_1', type: 'top-bar', label: 'TeleFluid', subtitle: 'M3E Surface · Apple Spring', visualId: 'material-3e', motionId: 'apple-hig', transitionId: 'fade-scale', layoutWidth: 'full' },
      { uid: 'tpl_2', type: 'search-bar', label: 'Search chats & media…', visualId: 'material-3e', motionId: 'apple-hig', transitionId: 'fade-scale', layoutWidth: 'full' },
      { uid: 'tpl_3', type: 'segmented-tabs', label: 'All / Unread / Channels', visualId: 'material-3e', motionId: 'apple-hig', transitionId: 'slide-push', layoutWidth: 'full' },
      { uid: 'tpl_4', type: 'swipe-row', label: 'Design Engineering', subtitle: 'Swipe right to archive', visualId: 'material-3e', motionId: 'apple-hig', transitionId: 'stagger-cascade', layoutWidth: 'full' },
      { uid: 'tpl_5', type: 'hero-card', label: 'Release v2.4 Notes', subtitle: 'Tap to morph container', visualId: 'material-3e', motionId: 'material-3e', transitionId: 'container-morph', layoutWidth: 'full' },
      { uid: 'tpl_6', type: 'fab', label: 'New Chat', visualId: 'material-3e', motionId: 'material-3e', transitionId: 'sheet-rise', layoutWidth: 'full' },
    ],
    secondaryBlocks: [
      { uid: 'tpl_s1', type: 'top-bar', label: 'Chat Thread · Alex', subtitle: 'Shared-Element Transition', visualId: 'material-3e', motionId: 'apple-hig', transitionId: 'slide-push', layoutWidth: 'full' },
      { uid: 'tpl_s2', type: 'toggle-row', label: '120Hz Spring Bubbles', subtitle: 'Velocity-preserving scroll', visualId: 'material-3e', motionId: 'apple-hig', transitionId: 'fade-scale', layoutWidth: 'full' },
      { uid: 'tpl_s3', type: 'bottom-sheet', label: 'Attachment Sheet', visualId: 'material-3e', motionId: 'apple-hig', transitionId: 'sheet-rise', layoutWidth: 'half' },
      { uid: 'tpl_s4', type: 'toast', label: 'Message Sent', visualId: 'material-3e', motionId: 'apple-hig', transitionId: 'fade-scale', layoutWidth: 'half' },
    ],
  },
  'desktop-settings': {
    name: 'Desktop Settings (GNOME Zero-Bounce)',
    viewport: 'desktop',
    blocks: [
      { uid: 'tpl_d1', type: 'top-bar', label: 'System Preferences', subtitle: 'GNOME GTK4 / Libadwaita', visualId: 'gnome-gtk', motionId: 'match', transitionId: 'fade-scale', layoutWidth: 'full' },
      { uid: 'tpl_d2', type: 'segmented-tabs', label: 'Appearance / Motion / Shortcuts', visualId: 'gnome-gtk', motionId: 'match', transitionId: 'fade-scale', layoutWidth: 'full' },
      { uid: 'tpl_d3', type: 'toggle-row', label: 'Zero-Bounce Desktop Popovers', subtitle: 'Critically damped AdwSpringAnimation', visualId: 'gnome-gtk', motionId: 'match', transitionId: 'fade-scale', layoutWidth: 'half' },
      { uid: 'tpl_d4', type: 'popover', label: 'Quick Menu (Outside-Click Dismiss)', visualId: 'gnome-gtk', motionId: 'match', transitionId: 'fade-scale', layoutWidth: 'half' },
      { uid: 'tpl_d5', type: 'button-group', label: 'Save Preferences', subtitle: 'Reset', visualId: 'gnome-gtk', motionId: 'match', transitionId: 'fade-scale', layoutWidth: 'full' },
    ],
    secondaryBlocks: [
      { uid: 'tpl_ds1', type: 'top-bar', label: 'Keyboard Shortcuts', subtitle: 'GNOME Settings', visualId: 'gnome-gtk', motionId: 'match', transitionId: 'slide-push', layoutWidth: 'full' },
      { uid: 'tpl_ds2', type: 'accordion', label: 'Window Management Bindings', visualId: 'gnome-gtk', motionId: 'match', transitionId: 'fade-scale', layoutWidth: 'full' },
    ],
  },
  blank: {
    name: 'Blank Canvas',
    viewport: 'mobile',
    blocks: [],
    secondaryBlocks: [],
  },
};

export interface SharedPlaygroundPayload {
  v: 2;
  viewport: 'mobile' | 'desktop';
  screenTransition: TransitionId;
  activeScreenIndex: number;
  screens: PlaygroundScreen[];
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((encoded.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodePlaygroundHash(payload: SharedPlaygroundPayload): string {
  return `#pg=${toBase64Url(JSON.stringify(payload))}`;
}

export function decodePlaygroundHash(hash: string): SharedPlaygroundPayload | null {
  if (!hash) return null;
  const match = hash.match(/#?pg=([A-Za-z0-9_-]+)/);
  if (!match) return null;
  try {
    const parsed = JSON.parse(fromBase64Url(match[1])) as Partial<SharedPlaygroundPayload>;
    if (
      parsed &&
      parsed.v === 2 &&
      (parsed.viewport === 'mobile' || parsed.viewport === 'desktop') &&
      Array.isArray(parsed.screens) &&
      parsed.screens.length > 0 &&
      parsed.screens.every(
        (s) =>
          s &&
          typeof s.id === 'string' &&
          typeof s.name === 'string' &&
          Array.isArray(s.blocks)
      )
    ) {
      return {
        v: 2,
        viewport: parsed.viewport,
        screenTransition: parsed.screenTransition ?? 'slide-push',
        activeScreenIndex: Math.min(
          Math.max(0, Number(parsed.activeScreenIndex) || 0),
          parsed.screens.length - 1
        ),
        screens: parsed.screens,
      };
    }
    return null;
  } catch {
    return null;
  }
}
