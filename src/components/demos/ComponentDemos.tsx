import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Check, ChevronDown, MoreVertical, Plus, Sparkles, X } from 'lucide-react';
import type { ResolvedRecipe } from '../../types/designSystem';

interface DemoProps {
  recipe: ResolvedRecipe;
  triggerNonce: number;
  instanceId: string;
}

export const ButtonDemo: React.FC<DemoProps> = ({ recipe, triggerNonce }) => {
  const [clicks, setClicks] = useState(0);
  const [rippleKey, setRippleKey] = useState(0);
  const [programmaticPress, setProgrammaticPress] = useState(false);
  const { tokens } = recipe.visual;
  const mechanic = recipe.motion.pressMechanic;

  useEffect(() => {
    if (triggerNonce === 0) return;
    setProgrammaticPress(true);
    setClicks((c) => c + 1);
    setRippleKey((k) => k + 1);
    const t = setTimeout(() => setProgrammaticPress(false), Math.round(220 / recipe.speed));
    return () => clearTimeout(t);
  }, [triggerNonce, recipe.speed]);

  const getTapTarget = () => {
    switch (mechanic) {
      case 'shape-morph-ripple':
        return { scale: 0.94, borderRadius: Math.max(6, Math.round(tokens.radius * 0.45)) };
      case 'hard-shadow-collapse':
        return { x: 4, y: 4, boxShadow: '0px 0px 0px #facc15' };
      case 'mechanical-detent-led':
        return { y: 3, scale: 0.985 };
      case 'tonal-zero-bounce':
        return { scale: 0.985 };
      case 'sharp-focus-ring':
        return { scale: 0.99 };
      case 'dashed-dot-invert':
        return { scale: 0.96 };
      default:
        return { scale: 0.95 };
    }
  };

  const tapTarget = getTapTarget();

  return (
    <div className="flex flex-col items-center gap-3">
      <motion.button
        type="button"
        onClick={() => {
          setClicks((c) => c + 1);
          setRippleKey((k) => k + 1);
        }}
        animate={
          programmaticPress
            ? tapTarget
            : { scale: 1, x: 0, y: 0, borderRadius: tokens.pillRadius === 999 ? 999 : tokens.radius, boxShadow: tokens.shadow }
        }
        whileTap={tapTarget}
        whileHover={
          mechanic === 'hard-shadow-collapse'
            ? { x: -1, y: -1 }
            : mechanic === 'fluent-reveal'
            ? { filter: 'brightness(1.08)' }
            : { filter: 'brightness(1.05)' }
        }
        transition={recipe.framerSnappy}
        style={{
          background: tokens.accentBg,
          color: tokens.accentText,
          border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.accentBorder}`,
          fontFamily: tokens.fontFamily,
          borderRadius: tokens.pillRadius === 999 ? 999 : tokens.radius,
          boxShadow: tokens.shadow,
        }}
        className="relative overflow-hidden px-5 py-2.5 text-sm font-semibold select-none flex items-center gap-2 focus:outline-none"
      >
        {mechanic === 'shape-morph-ripple' && rippleKey > 0 && (
          <motion.span
            key={rippleKey}
            initial={{ scale: 0, opacity: 0.45 }}
            animate={{ scale: 3.2, opacity: 0 }}
            transition={{ duration: 0.45 / recipe.speed, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 m-auto h-10 w-10 rounded-full"
            style={{ background: tokens.accent }}
          />
        )}
        {mechanic === 'mechanical-detent-led' && (
          <motion.span
            key={rippleKey}
            initial={{ scale: 1.5, opacity: 1 }}
            animate={{ scale: 1, opacity: 0.85 }}
            transition={recipe.framerEffect}
            className="h-2 w-2 rounded-full"
            style={{ background: tokens.accent, boxShadow: `0 0 8px ${tokens.accent}` }}
          />
        )}
        {mechanic === 'dashed-dot-invert' && (
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: tokens.accent }} />
        )}
        <span className="relative z-10">Primary Action</span>
      </motion.button>
      <div className="text-[11px] text-[#94a0b8] font-mono">
        Mechanic: <span className="text-[#dbe4f5]">{mechanic}</span> · Pressed {clicks}×
      </div>
    </div>
  );
};

export const ToggleDemo: React.FC<DemoProps> = ({ recipe, triggerNonce }) => {
  const [on, setOn] = useState(false);
  const { tokens } = recipe.visual;
  const mechanic = recipe.motion.pressMechanic;

  useEffect(() => {
    if (triggerNonce > 0) setOn((prev) => !prev);
  }, [triggerNonce]);

  const isBlocky = mechanic === 'hard-shadow-collapse' || mechanic === 'sharp-focus-ring';
  const trackRadius = isBlocky ? 4 : 999;
  const knobRadius = isBlocky ? 2 : 999;

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={() => setOn((v) => !v)}
        aria-pressed={on}
        style={{
          background: on ? tokens.accentBg : tokens.surfaceElevated,
          border: `${tokens.borderWidth}px ${tokens.borderStyle} ${on ? tokens.accentBorder : tokens.surfaceBorder}`,
          borderRadius: trackRadius,
          boxShadow: tokens.shadow,
        }}
        className="relative w-16 h-9 p-1 flex items-center cursor-pointer transition-colors"
      >
        <motion.div
          animate={{
            x: on ? 28 : 0,
            scaleX: mechanic === 'fluid-scale-highlight' && on ? [1, 1.22, 1] : 1,
            scale: mechanic === 'shape-morph-ripple' ? (on ? 1.08 : 0.88) : 1,
          }}
          transition={recipe.framerSnappy}
          style={{
            background: on ? tokens.accent : '#9aa6be',
            borderRadius: knobRadius,
          }}
          className="h-6 w-6 flex items-center justify-center shadow-sm"
        >
          {mechanic === 'sharp-focus-ring' && on && <Check className="h-3.5 w-3.5 text-[#111]" />}
        </motion.div>
      </button>
      <div className="text-[11px] font-mono text-[#94a0b8]">
        State: <span className="text-[#eef1f7]">{on ? 'ON' : 'OFF'}</span>
      </div>
    </div>
  );
};

export const TabsDemo: React.FC<DemoProps> = ({ recipe, triggerNonce, instanceId }) => {
  const tabs = ['Overview', 'Motion', 'Tokens'];
  const [active, setActive] = useState(0);
  const { tokens } = recipe.visual;

  useEffect(() => {
    if (triggerNonce > 0) setActive((i) => (i + 1) % tabs.length);
  }, [triggerNonce]);

  return (
    <div
      style={{
        background: tokens.surfaceBg,
        border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.surfaceBorder}`,
        borderRadius: tokens.radius,
        fontFamily: tokens.fontFamily,
        boxShadow: tokens.shadow,
      }}
      className="relative grid grid-cols-3 p-1 w-full max-w-xs"
    >
      {tabs.map((tab, idx) => {
        const isActive = active === idx;
        return (
          <button
            key={tab}
            type="button"
            onClick={() => setActive(idx)}
            className="relative py-2 text-xs font-medium z-10 transition-colors"
            style={{ color: isActive ? tokens.accentText : tokens.surfaceMuted }}
          >
            {isActive && (
              <motion.div
                layoutId={`tab-pill-${instanceId}`}
                transition={recipe.framerSnappy}
                style={{
                  background: tokens.accentBg,
                  border: `1px solid ${tokens.accentBorder}`,
                  borderRadius: Math.max(2, tokens.radius - 4),
                }}
                className="absolute inset-0 -z-10"
              />
            )}
            {tab}
          </button>
        );
      })}
    </div>
  );
};

export const SheetDemo: React.FC<DemoProps> = ({ recipe, triggerNonce }) => {
  const [open, setOpen] = useState(false);
  const { tokens } = recipe.visual;

  useEffect(() => {
    if (triggerNonce > 0) setOpen((v) => !v);
  }, [triggerNonce]);

  return (
    <div
      style={{
        background: tokens.surfaceBg,
        border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.surfaceBorder}`,
        borderRadius: tokens.radius,
        fontFamily: tokens.fontFamily,
      }}
      className="relative w-full max-w-xs h-52 overflow-hidden flex flex-col items-center justify-center p-4"
    >
      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen((v) => !v)}
        style={{
          background: tokens.accentBg,
          border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.accentBorder}`,
          color: tokens.accentText,
          borderRadius: tokens.radius,
        }}
        className="px-4 py-2 text-xs font-semibold"
      >
        {open ? 'Close Sheet' : 'Open Bottom Sheet'}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ y: '100%', opacity: 0.4 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={recipe.framerGentle}
            drag="y"
            dragConstraints={{ top: 0, bottom: 120 }}
            dragElastic={0.18}
            onDragEnd={(_, info) => {
              if (info.offset.y > 45) setOpen(false);
            }}
            style={{
              background: tokens.surfaceElevated,
              borderTop: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.accentBorder}`,
              borderTopLeftRadius: tokens.radius,
              borderTopRightRadius: tokens.radius,
            }}
            className="absolute inset-x-0 bottom-0 p-4 shadow-2xl cursor-grab active:cursor-grabbing"
          >
            <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-[#64748b]/60" />
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold" style={{ color: tokens.surfaceText }}>
                Interactive Sheet (Drag Down)
              </span>
              <button type="button" onClick={() => setOpen(false)} className="text-[#94a0b8] hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-[11px]" style={{ color: tokens.surfaceMuted }}>
              Driven by {recipe.motion.shortName} gentle physics.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const PopoverDemo: React.FC<DemoProps> = ({ recipe, triggerNonce }) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const { tokens } = recipe.visual;

  useEffect(() => {
    if (triggerNonce > 0) setOpen((v) => !v);
  }, [triggerNonce]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  return (
    <div ref={wrapRef} className="relative h-44 w-full max-w-xs flex items-start justify-end p-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          background: tokens.surfaceElevated,
          border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.surfaceBorder}`,
          color: tokens.surfaceText,
          borderRadius: tokens.radius,
          fontFamily: tokens.fontFamily,
        }}
        className="px-3 py-1.5 text-xs font-medium flex items-center gap-1.5"
      >
        <MoreVertical className="h-3.5 w-3.5" />
        Menu
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -4 }}
            transition={recipe.framerEffect}
            style={{
              background: tokens.surfaceElevated,
              border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.surfaceBorder}`,
              borderRadius: tokens.radius,
              boxShadow: tokens.shadow || '0 10px 28px rgba(0,0,0,0.45)',
              fontFamily: tokens.fontFamily,
              transformOrigin: 'top right',
            }}
            className="absolute right-2 top-12 w-44 p-1.5 z-20"
          >
            {['Pin to Top', 'Mute Alerts', 'Export Recipe'].map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => setOpen(false)}
                className="w-full text-left px-2.5 py-1.5 text-xs rounded hover:bg-white/10 transition-colors"
                style={{ color: tokens.surfaceText }}
              >
                {label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const DialogDemo: React.FC<DemoProps> = ({ recipe, triggerNonce }) => {
  const [open, setOpen] = useState(false);
  const { tokens } = recipe.visual;

  useEffect(() => {
    if (triggerNonce > 0) setOpen((v) => !v);
  }, [triggerNonce]);

  return (
    <div
      style={{
        background: tokens.surfaceBg,
        border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.surfaceBorder}`,
        borderRadius: tokens.radius,
        fontFamily: tokens.fontFamily,
      }}
      className="relative w-full max-w-xs h-52 flex items-center justify-center overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{
          background: tokens.accentBg,
          border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.accentBorder}`,
          color: tokens.accentText,
          borderRadius: tokens.radius,
        }}
        className="px-4 py-2 text-xs font-semibold"
      >
        Show Dialog
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={recipe.framerEffect}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/55 flex items-center justify-center p-4 z-20"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 6 }}
              transition={recipe.framerSnappy}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: tokens.surfaceElevated,
                border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.surfaceBorder}`,
                borderRadius: tokens.radius,
                boxShadow: tokens.shadow || '0 16px 36px rgba(0,0,0,0.5)',
              }}
              className="w-full p-4"
            >
              <div className="text-xs font-semibold" style={{ color: tokens.surfaceText }}>
                Apply Mixed Motion?
              </div>
              <p className="mt-1 text-[11px]" style={{ color: tokens.surfaceMuted }}>
                Uses {recipe.visual.shortName} surface + {recipe.motion.shortName} physics.
              </p>
              <div className="mt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-2.5 py-1 text-[11px] rounded bg-white/10 text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  style={{ background: tokens.accentBg, color: tokens.accentText, border: `1px solid ${tokens.accentBorder}` }}
                  className="px-2.5 py-1 text-[11px] rounded font-semibold"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const AccordionDemo: React.FC<DemoProps> = ({ recipe, triggerNonce }) => {
  const [open, setOpen] = useState(true);
  const { tokens } = recipe.visual;

  useEffect(() => {
    if (triggerNonce > 0) setOpen((v) => !v);
  }, [triggerNonce]);

  return (
    <div
      style={{
        background: tokens.surfaceElevated,
        border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.surfaceBorder}`,
        borderRadius: tokens.radius,
        fontFamily: tokens.fontFamily,
        boxShadow: tokens.shadow,
      }}
      className="w-full max-w-xs overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-4 py-3 flex items-center justify-between text-xs font-semibold"
        style={{ color: tokens.surfaceText }}
      >
        <span>Motion &amp; Physics Details</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={recipe.framerSnappy}>
          <ChevronDown className="h-4 w-4" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={recipe.framerSnappy}
            className="overflow-hidden"
          >
            <div className="px-4 pb-3 text-[11px] leading-relaxed" style={{ color: tokens.surfaceMuted }}>
              Visual tokens come from <strong>{recipe.visual.shortName}</strong> while height &amp; rotation physics run on{' '}
              <strong>{recipe.motion.shortName}</strong>.
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const ToastDemo: React.FC<DemoProps> = ({ recipe, triggerNonce }) => {
  const [visible, setVisible] = useState(true);
  const { tokens } = recipe.visual;

  useEffect(() => {
    if (triggerNonce > 0) {
      setVisible(false);
      const t = setTimeout(() => setVisible(true), 80);
      return () => clearTimeout(t);
    }
  }, [triggerNonce]);

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-xs">
      <button
        type="button"
        onClick={() => {
          setVisible(false);
          setTimeout(() => setVisible(true), 80);
        }}
        style={{
          background: tokens.surfaceElevated,
          border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.surfaceBorder}`,
          color: tokens.surfaceText,
          borderRadius: tokens.radius,
        }}
        className="px-3.5 py-1.5 text-xs font-medium flex items-center gap-1.5"
      >
        <Bell className="h-3.5 w-3.5" />
        Fire Toast
      </button>

      <div className="h-14 w-full flex items-center justify-center">
        <AnimatePresence mode="wait">
          {visible && (
            <motion.div
              key="toast-item"
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.96 }}
              transition={recipe.framerSnappy}
              style={{
                background: tokens.surfaceElevated,
                border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.accentBorder}`,
                borderRadius: tokens.radius,
                boxShadow: tokens.shadow || '0 10px 24px rgba(0,0,0,0.4)',
                fontFamily: tokens.fontFamily,
              }}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2"
            >
              <span className="text-xs font-medium" style={{ color: tokens.surfaceText }}>
                Saved to UI Studio
              </span>
              <button
                type="button"
                onClick={() => setVisible(false)}
                className="text-[11px] font-semibold"
                style={{ color: tokens.accent }}
              >
                Undo
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export const FabDemo: React.FC<DemoProps> = ({ recipe, triggerNonce }) => {
  const [expanded, setExpanded] = useState(false);
  const { tokens } = recipe.visual;

  useEffect(() => {
    if (triggerNonce > 0) setExpanded((v) => !v);
  }, [triggerNonce]);

  return (
    <motion.button
      type="button"
      layout
      onClick={() => setExpanded((v) => !v)}
      whileTap={{ scale: 0.94 }}
      transition={recipe.framerSnappy}
      style={{
        background: tokens.accentBg,
        border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.accentBorder}`,
        color: tokens.accentText,
        borderRadius: expanded ? tokens.pillRadius : tokens.radius,
        boxShadow: tokens.shadow || '0 10px 24px rgba(0,0,0,0.35)',
        fontFamily: tokens.fontFamily,
      }}
      className="h-12 px-3.5 flex items-center gap-2 overflow-hidden font-semibold text-xs"
    >
      <motion.span animate={{ rotate: expanded ? 45 : 0 }} transition={recipe.framerSnappy}>
        <Plus className="h-5 w-5" />
      </motion.span>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.span
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 'auto' }}
            exit={{ opacity: 0, width: 0 }}
            transition={recipe.framerSnappy}
            className="whitespace-nowrap overflow-hidden"
          >
            New Message
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
};

export const CardExpandDemo: React.FC<DemoProps> = ({ recipe, triggerNonce, instanceId }) => {
  const [expanded, setExpanded] = useState(false);
  const { tokens } = recipe.visual;

  useEffect(() => {
    if (triggerNonce > 0) setExpanded((v) => !v);
  }, [triggerNonce]);

  return (
    <motion.div
      layout
      layoutId={`card-expand-${instanceId}`}
      onClick={() => setExpanded((v) => !v)}
      transition={recipe.framerGentle}
      style={{
        background: tokens.surfaceElevated,
        border: `${tokens.borderWidth}px ${tokens.borderStyle} ${expanded ? tokens.accentBorder : tokens.surfaceBorder}`,
        borderRadius: tokens.radius,
        boxShadow: tokens.shadow,
        fontFamily: tokens.fontFamily,
      }}
      className={`cursor-pointer p-4 transition-colors ${expanded ? 'w-full max-w-xs' : 'w-52'}`}
    >
      <motion.div layout="position" className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4" style={{ color: tokens.accent }} />
          <span className="text-xs font-semibold" style={{ color: tokens.surfaceText }}>
            {expanded ? 'Expanded Container' : 'Tap to Expand'}
          </span>
        </div>
        <span className="text-[10px] font-mono" style={{ color: tokens.accent }}>
          {expanded ? 'OPEN' : 'CARD'}
        </span>
      </motion.div>

      <AnimatePresence>
        {expanded && (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={recipe.framerEffect}
            className="mt-2.5 text-[11px] leading-relaxed"
            style={{ color: tokens.surfaceMuted }}
          >
            Shared-element container transform using {recipe.motion.shortName} gentle physics and {recipe.visual.shortName} surfaces.
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
