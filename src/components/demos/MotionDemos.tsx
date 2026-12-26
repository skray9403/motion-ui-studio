import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Archive, Minus, Plus, RotateCcw } from 'lucide-react';
import type { ResolvedRecipe } from '../../types/designSystem';

interface MotionDemoProps {
  recipe: ResolvedRecipe;
  triggerNonce: number;
}

export const SpringRaceDemo: React.FC<MotionDemoProps> = ({ recipe, triggerNonce }) => {
  const [right, setRight] = useState(false);
  const { tokens } = recipe.visual;

  useEffect(() => {
    if (triggerNonce > 0) setRight((v) => !v);
  }, [triggerNonce]);

  const lanes = [
    { label: 'Snappy', tr: recipe.framerSnappy, color: tokens.accent },
    { label: 'Gentle', tr: recipe.framerGentle, color: '#34d399' },
    { label: 'Effects', tr: recipe.framerEffect, color: '#fbbf24' },
  ];

  return (
    <div className="w-full max-w-sm space-y-3">
      {lanes.map((lane) => (
        <div key={lane.label} className="space-y-1">
          <div className="flex justify-between text-[10px] font-mono text-[#94a0b8]">
            <span>{lane.label}</span>
            <span>{recipe.motion.shortName}</span>
          </div>
          <div
            onClick={() => setRight((v) => !v)}
            className="relative h-8 rounded-lg bg-[#111520] border border-[#2a3142] px-1.5 flex items-center cursor-pointer"
          >
            <motion.div
              animate={{ x: right ? 210 : 0 }}
              transition={lane.tr}
              style={{ background: lane.color }}
              className="h-5 w-5 rounded-full shadow"
            />
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => setRight((v) => !v)}
        style={{
          background: tokens.accentBg,
          border: `1px solid ${tokens.accentBorder}`,
          color: tokens.accentText,
          borderRadius: tokens.radius,
        }}
        className="w-full py-1.5 text-xs font-semibold"
      >
        Race Curves
      </button>
    </div>
  );
};

export const StaggerListDemo: React.FC<MotionDemoProps> = ({ recipe, triggerNonce }) => {
  const [runKey, setRunKey] = useState(1);
  const { tokens } = recipe.visual;

  useEffect(() => {
    if (triggerNonce > 0) setRunKey((k) => k + 1);
  }, [triggerNonce]);

  const rows = ['Design Tokens', 'Spring Solver', 'Container Morph', 'Gesture Physics', 'Code Export'];

  return (
    <div className="w-full max-w-xs space-y-2">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setRunKey((k) => k + 1)}
          className="text-[11px] font-mono text-[#8ab4ff] hover:underline flex items-center gap-1"
        >
          <RotateCcw className="h-3 w-3" /> Replay Stagger
        </button>
      </div>
      <div key={runKey} className="space-y-1.5">
        {rows.map((row, idx) => (
          <motion.div
            key={row}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              ...recipe.framerSnappy,
              delay: (idx * recipe.motion.staggerSec) / recipe.speed,
            }}
            style={{
              background: tokens.surfaceElevated,
              border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.surfaceBorder}`,
              borderRadius: tokens.radius,
              fontFamily: tokens.fontFamily,
            }}
            className="px-3 py-2 text-xs flex items-center justify-between"
          >
            <span style={{ color: tokens.surfaceText }}>{row}</span>
            <span className="text-[10px] font-mono" style={{ color: tokens.accent }}>
              +{Math.round((idx * recipe.motion.staggerSec * 1000) / recipe.speed)}ms
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export const SwipeRowDemo: React.FC<MotionDemoProps> = ({ recipe, triggerNonce }) => {
  const [swiped, setSwiped] = useState(false);
  const { tokens } = recipe.visual;

  useEffect(() => {
    if (triggerNonce > 0) setSwiped((v) => !v);
  }, [triggerNonce]);

  return (
    <div className="w-full max-w-xs space-y-2">
      <div
        style={{ borderRadius: tokens.radius }}
        className="relative overflow-hidden bg-[#1d3a2c] border border-[#2d6148]"
      >
        <div className="absolute inset-y-0 left-3 flex items-center gap-1.5 text-xs font-semibold text-[#6ee7b7]">
          <Archive className="h-4 w-4" /> Archive
        </div>
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 110 }}
          dragElastic={0.18}
          animate={{ x: swiped ? 92 : 0 }}
          onDragEnd={(_, info) => setSwiped(info.offset.x > 55)}
          transition={recipe.framerSnappy}
          style={{
            background: tokens.surfaceElevated,
            border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.surfaceBorder}`,
            borderRadius: tokens.radius,
            fontFamily: tokens.fontFamily,
          }}
          className="relative z-10 px-4 py-3 cursor-grab active:cursor-grabbing select-none"
        >
          <div className="text-xs font-semibold" style={{ color: tokens.surfaceText }}>
            Drag Right to Archive →
          </div>
          <div className="text-[11px]" style={{ color: tokens.surfaceMuted }}>
            1:1 drag + {recipe.motion.shortName} snap-back
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export const CounterDemo: React.FC<MotionDemoProps> = ({ recipe, triggerNonce }) => {
  const [count, setCount] = useState(24);
  const { tokens } = recipe.visual;

  useEffect(() => {
    if (triggerNonce > 0) setCount((c) => c + 1);
  }, [triggerNonce]);

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => setCount((c) => Math.max(0, c - 1))}
        style={{
          background: tokens.surfaceElevated,
          border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.surfaceBorder}`,
          borderRadius: tokens.radius,
        }}
        className="h-9 w-9 flex items-center justify-center text-white"
      >
        <Minus className="h-4 w-4" />
      </button>

      <div className="h-12 w-20 overflow-hidden flex items-center justify-center relative">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={count}
            initial={{ y: 20, opacity: 0, scale: 0.88 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -20, opacity: 0, scale: 0.88 }}
            transition={recipe.framerSnappy}
            style={{ color: tokens.accent, fontFamily: tokens.fontFamily }}
            className="text-3xl font-bold font-mono"
          >
            {count}
          </motion.span>
        </AnimatePresence>
      </div>

      <button
        type="button"
        onClick={() => setCount((c) => c + 1)}
        style={{
          background: tokens.accentBg,
          border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.accentBorder}`,
          color: tokens.accentText,
          borderRadius: tokens.radius,
        }}
        className="h-9 w-9 flex items-center justify-center"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
};

export const MaskRevealDemo: React.FC<MotionDemoProps> = ({ recipe, triggerNonce }) => {
  const [revealed, setRevealed] = useState(true);
  const { tokens } = recipe.visual;

  useEffect(() => {
    if (triggerNonce > 0) setRevealed((v) => !v);
  }, [triggerNonce]);

  return (
    <div className="w-full max-w-xs space-y-3">
      <motion.div
        animate={{
          clipPath: revealed ? 'inset(0% 0% 0% 0% round 12px)' : 'inset(0% 100% 0% 0% round 12px)',
          opacity: revealed ? 1 : 0.25,
        }}
        transition={recipe.framerGentle}
        style={{
          background: `linear-gradient(135deg, ${tokens.accentBg}, ${tokens.surfaceElevated})`,
          border: `${tokens.borderWidth}px ${tokens.borderStyle} ${tokens.accentBorder}`,
          borderRadius: tokens.radius,
          fontFamily: tokens.fontFamily,
        }}
        className="p-4 text-center"
      >
        <div className="text-xs font-semibold" style={{ color: tokens.accentText }}>
          Clip-Path Shutter Reveal
        </div>
        <div className="mt-1 text-[11px]" style={{ color: tokens.surfaceMuted }}>
          {recipe.motion.shortName} gentle curve
        </div>
      </motion.div>
      <button
        type="button"
        onClick={() => setRevealed((v) => !v)}
        className="w-full py-1.5 text-xs rounded-lg border border-[#2a3142] bg-[#161b27] text-[#dce4f5] hover:border-[#5b82cf]"
      >
        {revealed ? 'Mask Out' : 'Reveal In'}
      </button>
    </div>
  );
};

export const FocusHoverDemo: React.FC<MotionDemoProps> = ({ recipe, triggerNonce }) => {
  const [focusedIdx, setFocusedIdx] = useState(0);
  const { tokens } = recipe.visual;

  useEffect(() => {
    if (triggerNonce > 0) setFocusedIdx((i) => (i + 1) % 3);
  }, [triggerNonce]);

  const items = ['Keyboard Focus', 'Pointer Hover', 'Active Press'];

  return (
    <div className="grid grid-cols-3 gap-2 w-full max-w-sm">
      {items.map((label, idx) => {
        const isFocused = focusedIdx === idx;
        return (
          <motion.button
            key={label}
            type="button"
            onClick={() => setFocusedIdx(idx)}
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            animate={{
              boxShadow: isFocused ? `0 0 0 2px ${tokens.accent}` : tokens.shadow || 'none',
            }}
            transition={recipe.framerEffect}
            style={{
              background: tokens.surfaceElevated,
              border: `${tokens.borderWidth}px ${tokens.borderStyle} ${isFocused ? tokens.accentBorder : tokens.surfaceBorder}`,
              borderRadius: tokens.radius,
              color: tokens.surfaceText,
              fontFamily: tokens.fontFamily,
            }}
            className="p-3 text-[11px] font-medium text-center"
          >
            {label}
          </motion.button>
        );
      })}
    </div>
  );
};
