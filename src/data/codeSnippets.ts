import type { PlaygroundBlock, ResolvedRecipe } from '../types/designSystem';
import { CATALOG_ITEMS } from './catalog';
import { LANGUAGES } from './languages';
import { TRANSITIONS } from './transitions';

export function generateCodeSnippets(
  itemId: string,
  recipe: ResolvedRecipe
): Record<'compose' | 'swiftui' | 'gtk4' | 'web', string> {
  const item = CATALOG_ITEMS.find((i) => i.id === itemId);
  const compName = item ? item.name : itemId;
  const { visual, motion, transition } = recipe;
  const snappy = motion.physics.snappy;

  const framerTransitionStr =
    snappy.type === 'spring'
      ? `{ type: "spring", stiffness: ${snappy.stiffness}, damping: ${snappy.damping}, mass: ${snappy.mass} }`
      : `{ type: "tween", duration: ${snappy.duration}, ease: ${JSON.stringify(snappy.ease)} }`;

  const compose = `// ${compName}
// Visual: ${visual.name} | Motion: ${motion.name} | Transition: ${transition.label}
val motionSpec = ${motion.nativeRefs.compose}
val cornerRadius = ${visual.tokens.radius}.dp

Surface(
    shape = RoundedCornerShape(cornerRadius),
    color = Color(0xFF${visual.tokens.surfaceElevated.replace('#', '').toUpperCase()}),
    border = BorderStroke(${visual.tokens.borderWidth}.dp, Color(0xFF${visual.tokens.surfaceBorder.replace('#', '').toUpperCase()}))
) {
    // Animate state & ${transition.label} transition using motionSpec
    AnimatedContent(targetState = active, transitionSpec = {
        fadeIn(motionSpec) togetherWith fadeOut(motionSpec)
    }) { state ->
        Text("${compName}", color = Color(0xFF${visual.tokens.surfaceText.replace('#', '').toUpperCase()}))
    }
}`;

  const swiftui = `// ${compName}
// Visual: ${visual.name} | Motion: ${motion.name} | Transition: ${transition.label}
Button("${compName}") {
    withAnimation(${motion.nativeRefs.swiftui}) {
        isActive.toggle()
    }
}
.padding(.horizontal, 16)
.padding(.vertical, 10)
.background(Color(hex: "${visual.tokens.accentBg}"))
.clipShape(RoundedRectangle(cornerRadius: ${visual.tokens.radius}, style: .continuous))`;

  const gtk4 = `// ${compName} (GTK4 / Libadwaita)
// Visual: ${visual.name} | Motion: ${motion.name} | Transition: ${transition.label}
AdwSpringParams *params = ${motion.nativeRefs.gtk4};
AdwAnimation *anim = adw_spring_animation_new(
    GTK_WIDGET(target), 0.0, 1.0, params,
    adw_callback_animation_target_new(on_frame, NULL, NULL)
);
adw_animation_play(anim);`;

  const web = `// ${compName} (React + framer-motion)
// Visual: ${visual.name} | Motion: ${motion.name} | Transition: ${transition.label}
import { motion } from "framer-motion";

export function StyledElement() {
  return (
    <motion.button
      initial={${JSON.stringify(transition.initial)}}
      animate={${JSON.stringify(transition.animate)}}
      whileTap={${
        visual.pressMechanic === 'hard-shadow-collapse'
          ? '{ x: 4, y: 4 }'
          : visual.pressMechanic === 'shape-morph-ripple'
          ? '{ scale: 0.96, borderRadius: 10 }'
          : '{ scale: 0.96 }'
      }}
      transition={${framerTransitionStr}}
      style={{
        borderRadius: ${visual.tokens.radius},
        background: "${visual.tokens.accentBg}",
        border: "${visual.tokens.borderWidth}px ${visual.tokens.borderStyle} ${visual.tokens.accentBorder}",
        color: "${visual.tokens.accentText}",
      }}
    >
      ${compName}
    </motion.button>
  );
}`;

  return { compose, swiftui, gtk4, web };
}

export function generatePlaygroundExport(
  blocks: PlaygroundBlock[],
  format: 'json' | 'compose' | 'web'
): string {
  if (format === 'json') {
    return JSON.stringify(
      {
        schema: 'motion-ui-studio/screen-v1',
        exportedAt: '2026-12-26',
        count: blocks.length,
        blocks: blocks.map((b) => ({
          type: b.type,
          label: b.label,
          visual: b.visualId,
          motion: b.motionId === 'match' ? b.visualId : b.motionId,
          transition: b.transitionId,
        })),
      },
      null,
      2
    );
  }

  if (format === 'compose') {
    if (blocks.length === 0) {
      return '// Add blocks to the playground canvas to generate a Jetpack Compose screen.';
    }
    const rows = blocks
      .map((b, idx) => {
        const visual = LANGUAGES[b.visualId];
        const motion = b.motionId === 'match' ? visual : LANGUAGES[b.motionId];
        const tr = TRANSITIONS[b.transitionId];
        return `    // ${idx + 1}. ${b.type} — Visual: ${visual.shortName}, Motion: ${motion.shortName}, Transition: ${tr.label}
    StudioBlock(
        title = "${b.label}",
        cornerRadius = ${visual.tokens.radius}.dp,
        motionSpec = ${motion.nativeRefs.compose}
    )`;
      })
      .join('\n\n');

    return `@Composable
fun AssembledScreen() {
    Column(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
${rows}
    }
}`;
  }

  // web (React + framer-motion)
  if (blocks.length === 0) {
    return '// Add blocks to the playground canvas to generate a React + framer-motion screen.';
  }
  const jsxBlocks = blocks
    .map((b) => {
      const visual = LANGUAGES[b.visualId];
      const motion = b.motionId === 'match' ? visual : LANGUAGES[b.motionId];
      const tr = TRANSITIONS[b.transitionId];
      const spec = motion.physics.snappy;
      const trSpec =
        spec.type === 'spring'
          ? `{ type: "spring", stiffness: ${spec.stiffness}, damping: ${spec.damping}, mass: ${spec.mass} }`
          : `{ type: "tween", duration: ${spec.duration}, ease: ${JSON.stringify(spec.ease)} }`;
      return `      <motion.div
        initial={${JSON.stringify(tr.initial)}}
        animate={${JSON.stringify(tr.animate)}}
        transition={${trSpec}}
        style={{ borderRadius: ${visual.tokens.radius}, border: "${visual.tokens.borderWidth}px ${visual.tokens.borderStyle} ${visual.tokens.surfaceBorder}" }}
      >
        {/* ${b.type}: ${b.label} (${visual.shortName} + ${motion.shortName}) */}
        ${b.label}
      </motion.div>`;
    })
    .join('\n');

  return `import { motion } from "framer-motion";

export function AssembledScreen() {
  return (
    <div className="flex flex-col gap-3 p-4">
${jsxBlocks}
    </div>
  );
}`;
}
