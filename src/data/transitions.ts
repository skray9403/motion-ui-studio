import type { TransitionPreset, TransitionId } from '../types/designSystem';

export const TRANSITION_ORDER: TransitionId[] = [
  'fade-scale',
  'slide-push',
  'sheet-rise',
  'container-morph',
  'clip-reveal',
  'stagger-cascade',
  'hard-cut',
];

export const TRANSITIONS: Record<TransitionId, TransitionPreset> = {
  'fade-scale': {
    id: 'fade-scale',
    label: 'Fade + Scale',
    description: 'Clean opacity & subtle depth scale for dialogs, cards, and popovers.',
    initial: { opacity: 0, scale: 0.92, y: 6 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.95, y: 4 },
  },
  'slide-push': {
    id: 'slide-push',
    label: 'Slide Push',
    description: 'Horizontal navigation push used in iOS, Material, and GTK stacks.',
    initial: { opacity: 0, x: 42 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -32 },
  },
  'sheet-rise': {
    id: 'sheet-rise',
    label: 'Bottom Sheet Rise',
    description: 'Vertical modal presentation rising from the bottom edge.',
    initial: { opacity: 0.25, y: 56 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 56 },
  },
  'container-morph': {
    id: 'container-morph',
    label: 'Container Morph',
    description: 'Expressive radius + scale expansion inspired by Material 3E shared containers.',
    initial: { opacity: 0.3, scale: 0.84, borderRadius: 28 },
    animate: { opacity: 1, scale: 1, borderRadius: 14 },
    exit: { opacity: 0, scale: 0.88, borderRadius: 24 },
  },
  'clip-reveal': {
    id: 'clip-reveal',
    label: 'Clip Mask Reveal',
    description: 'Directional shutter wipe using GPU-accelerated clip-path.',
    initial: { opacity: 0.4, clipPath: 'inset(0% 100% 0% 0% round 10px)' },
    animate: { opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 10px)' },
    exit: { opacity: 0, clipPath: 'inset(0% 0% 0% 100% round 10px)' },
  },
  'stagger-cascade': {
    id: 'stagger-cascade',
    label: 'Stagger Cascade',
    description: 'Layered vertical lift with slight perspective settle for feed/list mounts.',
    initial: { opacity: 0, y: 24, scale: 0.97 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -14, scale: 0.98 },
  },
  'hard-cut': {
    id: 'hard-cut',
    label: 'Hard Cut / Brutal Snap',
    description: 'Zero-blur mechanical snap with offset punch for Neo-Brutalism & hardware UI.',
    initial: { opacity: 0, x: -6, y: -6 },
    animate: { opacity: 1, x: 0, y: 0 },
    exit: { opacity: 0, x: 6, y: 6 },
    forceLinear: true,
  },
};
