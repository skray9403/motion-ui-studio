import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { ResolvedRecipe } from '../../types/designSystem';
import {
  AccordionDemo,
  ButtonDemo,
  CardExpandDemo,
  DialogDemo,
  FabDemo,
  PopoverDemo,
  SheetDemo,
  TabsDemo,
  ToastDemo,
  ToggleDemo,
} from './ComponentDemos';
import {
  CounterDemo,
  FocusHoverDemo,
  MaskRevealDemo,
  SpringRaceDemo,
  StaggerListDemo,
  SwipeRowDemo,
} from './MotionDemos';

interface DemoRendererProps {
  itemId: string;
  recipe: ResolvedRecipe;
  triggerNonce: number;
  transitionNonce: number;
  instanceId: string;
}

export const DemoRenderer: React.FC<DemoRendererProps> = ({
  itemId,
  recipe,
  triggerNonce,
  transitionNonce,
  instanceId,
}) => {
  const renderInner = () => {
    switch (itemId) {
      case 'comp-button':
        return <ButtonDemo recipe={recipe} triggerNonce={triggerNonce} instanceId={instanceId} />;
      case 'comp-toggle':
        return <ToggleDemo recipe={recipe} triggerNonce={triggerNonce} instanceId={instanceId} />;
      case 'comp-tabs':
        return <TabsDemo recipe={recipe} triggerNonce={triggerNonce} instanceId={instanceId} />;
      case 'comp-sheet':
        return <SheetDemo recipe={recipe} triggerNonce={triggerNonce} instanceId={instanceId} />;
      case 'comp-popover':
        return <PopoverDemo recipe={recipe} triggerNonce={triggerNonce} instanceId={instanceId} />;
      case 'comp-dialog':
        return <DialogDemo recipe={recipe} triggerNonce={triggerNonce} instanceId={instanceId} />;
      case 'comp-accordion':
        return <AccordionDemo recipe={recipe} triggerNonce={triggerNonce} instanceId={instanceId} />;
      case 'comp-toast':
        return <ToastDemo recipe={recipe} triggerNonce={triggerNonce} instanceId={instanceId} />;
      case 'comp-fab':
        return <FabDemo recipe={recipe} triggerNonce={triggerNonce} instanceId={instanceId} />;
      case 'comp-card-expand':
        return <CardExpandDemo recipe={recipe} triggerNonce={triggerNonce} instanceId={instanceId} />;
      case 'mot-spring-lab':
        return <SpringRaceDemo recipe={recipe} triggerNonce={triggerNonce} />;
      case 'mot-stagger':
        return <StaggerListDemo recipe={recipe} triggerNonce={triggerNonce} />;
      case 'mot-swipe':
        return <SwipeRowDemo recipe={recipe} triggerNonce={triggerNonce} />;
      case 'mot-counter':
        return <CounterDemo recipe={recipe} triggerNonce={triggerNonce} />;
      case 'mot-mask':
        return <MaskRevealDemo recipe={recipe} triggerNonce={triggerNonce} />;
      case 'mot-focus-hover':
        return <FocusHoverDemo recipe={recipe} triggerNonce={triggerNonce} />;
      default:
        return <ButtonDemo recipe={recipe} triggerNonce={triggerNonce} instanceId={instanceId} />;
    }
  };

  const transitionTiming = recipe.transition.forceLinear
    ? { type: 'tween' as const, duration: 0.08 / recipe.speed, ease: 'linear' as const }
    : recipe.framerGentle;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${itemId}-${recipe.transition.id}-${transitionNonce}`}
        initial={recipe.transition.initial}
        animate={recipe.transition.animate}
        exit={recipe.transition.exit}
        transition={transitionTiming}
        className="w-full flex items-center justify-center"
      >
        {renderInner()}
      </motion.div>
    </AnimatePresence>
  );
};
