import type {
  LanguageId,
  MotionOverrideId,
  PlaygroundBlock,
  PlaygroundBlockType,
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
  layoutWidth: 'full' | 'half' = 'full'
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

export function reorderBlocks(
  blocks: PlaygroundBlock[],
  fromUid: string,
  toUid: string
): PlaygroundBlock[] {
  if (fromUid === toUid) return blocks;
  const fromIdx = blocks.findIndex((b) => b.uid === fromUid);
  const toIdx = blocks.findIndex((b) => b.uid === toUid);
  if (fromIdx === -1 || toIdx === -1) return blocks;
  const next = [...blocks];
  const [moved] = next.splice(fromIdx, 1);
  next.splice(toIdx, 0, moved);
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

export function createScreen(name: string, blocks: PlaygroundBlock[] = []): PlaygroundScreen {
  uidCounter += 1;
  return {
    id: `scr_${Date.now().toString(36)}_${uidCounter}`,
    name,
    blocks,
  };
}

export function addScreen(screens: PlaygroundScreen[], name?: string): PlaygroundScreen[] {
  const nextName = name ?? `Screen ${screens.length + 1}`;
  return [...screens, createScreen(nextName, [])];
}

export function removeScreen(screens: PlaygroundScreen[], screenId: string): PlaygroundScreen[] {
  if (screens.length <= 1) return screens;
  return screens.filter((s) => s.id !== screenId);
}

export function updateScreenBlocks(
  screens: PlaygroundScreen[],
  screenId: string,
  updater: (blocks: PlaygroundBlock[]) => PlaygroundBlock[]
): PlaygroundScreen[] {
  return screens.map((s) => (s.id === screenId ? { ...s, blocks: updater(s.blocks) } : s));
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
      { uid: 'tpl_1', type: 'top-bar', label: 'TeleFluid', subtitle: 'M3E Surface · Apple Spring', visualId: 'material-3e', motionId: 'apple-hig', transitionId: 'fade-scale', layoutWidth: 'full' },
      { uid: 'tpl_2', type: 'search-bar', label: 'Search chats & media…', visualId: 'material-3e', motionId: 'apple-hig', transitionId: 'fade-scale', layoutWidth: 'full' },
      { uid: 'tpl_3', type: 'segmented-tabs', label: 'All / Unread / Channels', visualId: 'material-3e', motionId: 'apple-hig', transitionId: 'slide-push', layoutWidth: 'full' },
      { uid: 'tpl_4', type: 'hero-card', label: 'Release v2 Notes', subtitle: 'Half-width card', visualId: 'material-3e', motionId: 'material-3e', transitionId: 'container-morph', layoutWidth: 'half' },
      { uid: 'tpl_5', type: 'toggle-row', label: 'Spring 120Hz', subtitle: 'Live physics', visualId: 'apple-hig', motionId: 'apple-hig', transitionId: 'fade-scale', layoutWidth: 'half' },
      { uid: 'tpl_6', type: 'swipe-row', label: 'Design Engineering', subtitle: 'Swipe right to archive', visualId: 'material-3e', motionId: 'apple-hig', transitionId: 'stagger-cascade', layoutWidth: 'full' },
      { uid: 'tpl_7', type: 'fab', label: 'New Chat', visualId: 'material-3e', motionId: 'material-3e', transitionId: 'sheet-rise', layoutWidth: 'full' },
    ],
  },
  'desktop-settings': {
    name: 'Desktop Settings (GNOME Zero-Bounce)',
    viewport: 'desktop',
    blocks: [
      { uid: 'tpl_d1', type: 'top-bar', label: 'System Preferences', subtitle: 'GNOME GTK4 / Libadwaita', visualId: 'gnome-gtk', motionId: 'match', transitionId: 'fade-scale', layoutWidth: 'full' },
      { uid: 'tpl_d2', type: 'segmented-tabs', label: 'Appearance / Motion / Shortcuts', visualId: 'gnome-gtk', motionId: 'match', transitionId: 'fade-scale', layoutWidth: 'full' },
      { uid: 'tpl_d3', type: 'toggle-row', label: 'Zero-Bounce Popovers', subtitle: 'Critically damped', visualId: 'gnome-gtk', motionId: 'match', transitionId: 'fade-scale', layoutWidth: 'half' },
      { uid: 'tpl_d4', type: 'popover', label: 'Quick Menu', visualId: 'gnome-gtk', motionId: 'match', transitionId: 'fade-scale', layoutWidth: 'half' },
      { uid: 'tpl_d5', type: 'button-group', label: 'Save Preferences', subtitle: 'Reset', visualId: 'gnome-gtk', motionId: 'match', transitionId: 'fade-scale', layoutWidth: 'full' },
    ],
  },
  blank: {
    name: 'Blank Canvas',
    viewport: 'mobile',
    blocks: [],
  },
};

export function createInitialScreens(): PlaygroundScreen[] {
  return [
    {
      id: 'screen-1',
      name: 'Screen 1',
      blocks: STARTER_TEMPLATES['mobile-chat'].blocks.map((b) => ({ ...b })),
    },
    {
      id: 'screen-2',
      name: 'Screen 2',
      blocks: STARTER_TEMPLATES['desktop-settings'].blocks.map((b) => ({ ...b })),
    },
  ];
}

export interface PlaygroundShareState {
  viewport: 'mobile' | 'desktop';
  activeScreenId: string;
  screens: PlaygroundScreen[];
}

function utf8ToBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = btoa(binary);
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUtf8(input: string): string {
  let base64 = input.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4 !== 0) {
    base64 += '=';
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodePlaygroundHash(state: PlaygroundShareState): string {
  const json = JSON.stringify(state);
  return `#pg=${utf8ToBase64Url(json)}`;
}

export function decodePlaygroundHash(hash: string): PlaygroundShareState | null {
  try {
    if (!hash || typeof hash !== 'string') return null;
    const raw = hash.startsWith('#') ? hash.slice(1) : hash;
    const prefix = 'pg=';
    const idx = raw.indexOf(prefix);
    if (idx === -1) return null;
    const payload = raw.slice(idx + prefix.length).split('&')[0];
    if (!payload) return null;
    const parsed = JSON.parse(base64UrlToUtf8(payload));
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      (parsed.viewport !== 'mobile' && parsed.viewport !== 'desktop') ||
      typeof parsed.activeScreenId !== 'string' ||
      !Array.isArray(parsed.screens) ||
      parsed.screens.length === 0
    ) {
      return null;
    }
    const validScreens: PlaygroundScreen[] = parsed.screens.filter(
      (s: unknown): s is PlaygroundScreen =>
        !!s &&
        typeof s === 'object' &&
        typeof (s as PlaygroundScreen).id === 'string' &&
        typeof (s as PlaygroundScreen).name === 'string' &&
        Array.isArray((s as PlaygroundScreen).blocks)
    );
    if (validScreens.length === 0) return null;
    return {
      viewport: parsed.viewport,
      activeScreenId: parsed.activeScreenId,
      screens: validScreens,
    };
  } catch {
    return null;
  }
}
