import type { Transition } from 'framer-motion';

export type LanguageId =
  | 'material-3e'
  | 'apple-hig'
  | 'gnome-gtk'
  | 'teenage-eng'
  | 'ibm-carbon'
  | 'jetbrains'
  | 'neobrutalism'
  | 'nothing-os'
  | 'fluent';

export type MotionOverrideId = 'match' | LanguageId;

export type TransitionId =
  | 'fade-scale'
  | 'slide-push'
  | 'sheet-rise'
  | 'container-morph'
  | 'clip-reveal'
  | 'stagger-cascade'
  | 'hard-cut';

export type SpeedFactor = 1 | 0.5 | 0.25;

export interface CustomSpringOverride {
  stiffness: number;
  damping: number;
  mass: number;
}

export interface SpringSpec {
  type: 'spring';
  stiffness: number;
  damping: number;
  mass: number;
  label: string;
}

export interface TweenSpec {
  type: 'tween';
  duration: number; // seconds
  ease: [number, number, number, number] | 'linear';
  label: string;
}

export type MotionSpec = SpringSpec | TweenSpec;

export interface VisualTokens {
  accent: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  surfaceBg: string;
  surfaceElevated: string;
  surfaceBorder: string;
  surfaceText: string;
  surfaceMuted: string;
  radius: number; // px
  pillRadius: number; // px
  borderWidth: number; // px
  borderStyle: 'solid' | 'dashed';
  shadow: string;
  pressedShadow: string;
  fontFamily: string;
}

export type PressMechanic =
  | 'shape-morph-ripple'
  | 'fluid-scale-highlight'
  | 'tonal-zero-bounce'
  | 'mechanical-detent-led'
  | 'sharp-focus-ring'
  | 'ide-compact-glow'
  | 'hard-shadow-collapse'
  | 'dashed-dot-invert'
  | 'fluent-reveal';

export interface DesignLanguage {
  id: LanguageId;
  name: string;
  shortName: string;
  tagline: string;
  tokens: VisualTokens;
  pressMechanic: PressMechanic;
  physics: {
    snappy: MotionSpec;
    gentle: MotionSpec;
    effect: MotionSpec;
  };
  staggerSec: number;
  nativeRefs: {
    compose: string;
    swiftui: string;
    gtk4: string;
  };
}

export interface TransitionPreset {
  id: TransitionId;
  label: string;
  description: string;
  initial: Record<string, number | string>;
  animate: Record<string, number | string>;
  exit: Record<string, number | string>;
  forceLinear?: boolean;
}

export interface ResolvedRecipe {
  visual: DesignLanguage;
  motion: DesignLanguage;
  transition: TransitionPreset;
  speed: SpeedFactor;
  customSpring?: CustomSpringOverride;
  framerSnappy: Transition;
  framerGentle: Transition;
  framerEffect: Transition;
}

export interface CurvePoint {
  t: number; // ms
  value: number; // 0 -> 1 (may overshoot > 1)
  velocity: number; // units / second
}

export interface LibraryLink {
  name: string;
  url: string;
}

export type CatalogKind = 'component' | 'motion';

export interface CatalogItem {
  id: string;
  kind: CatalogKind;
  name: string;
  desc: string;
  motionRole: 'snappy' | 'gentle' | 'effect';
  libs: LibraryLink[];
}

export type PlaygroundBlockType =
  | 'top-bar'
  | 'search-bar'
  | 'segmented-tabs'
  | 'hero-card'
  | 'toggle-row'
  | 'button-group'
  | 'swipe-row'
  | 'accordion'
  | 'fab'
  | 'popover'
  | 'bottom-sheet'
  | 'toast';

export type PlaygroundLayoutWidth = 'full' | 'half';

export interface PlaygroundBlock {
  uid: string;
  type: PlaygroundBlockType;
  label: string;
  subtitle?: string;
  visualId: LanguageId;
  motionId: MotionOverrideId;
  transitionId: TransitionId;
  layoutWidth?: PlaygroundLayoutWidth;
}

export interface PlaygroundScreen {
  id: string;
  name: string;
  blocks: PlaygroundBlock[];
}

export type PlaygroundExportFormat = 'json' | 'compose' | 'swiftui' | 'web';
