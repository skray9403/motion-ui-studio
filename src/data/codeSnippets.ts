import type {
  CustomSpringOverride,
  PlaygroundBlock,
  PlaygroundExportFormat,
  ResolvedRecipe,
} from '../types/designSystem';
import { computeDampingRatio } from '../engine/springMath';
import { CATALOG_ITEMS } from './catalog';
import { LANGUAGES } from './languages';
import { TRANSITIONS } from './transitions';

function formatComposeSpring(custom?: CustomSpringOverride, fallback?: string): string {
  if (!custom) return fallback ?? 'spring(dampingRatio = 0.7f, stiffness = 400f)';
  const { zeta } = computeDampingRatio(custom.stiffness, custom.damping, custom.mass);
  return `spring(dampingRatio = ${zeta.toFixed(2)}f, stiffness = ${custom.stiffness}f)`;
}

function formatSwiftUiSpring(custom?: CustomSpringOverride, fallback?: string): string {
  if (!custom) return fallback ?? '.spring(response: 0.32, dampingFraction: 0.72)';
  return `.interpolatingSpring(mass: ${custom.mass.toFixed(2)}, stiffness: ${custom.stiffness}, damping: ${custom.damping})`;
}

function formatGtkSpring(custom?: CustomSpringOverride, fallback?: string): string {
  if (!custom) return fallback ?? 'adw_spring_params_new(0.85, 1.0, 420.0)';
  const { zeta } = computeDampingRatio(custom.stiffness, custom.damping, custom.mass);
  return `adw_spring_params_new(${zeta.toFixed(2)}, ${custom.mass.toFixed(2)}, ${custom.stiffness}.0)`;
}

export function generateCodeSnippets(
  itemId: string,
  recipe: ResolvedRecipe
): Record<'compose' | 'swiftui' | 'gtk4' | 'web', string> {
  const item = CATALOG_ITEMS.find((i) => i.id === itemId);
  const compName = item ? item.name : itemId;
  const { visual, motion, transition, customSpring } = recipe;
  const snappy = motion.physics.snappy;

  const composeMotionRef = formatComposeSpring(customSpring, motion.nativeRefs.compose);
  const swiftUiMotionRef = formatSwiftUiSpring(customSpring, motion.nativeRefs.swiftui);
  const gtkMotionRef = formatGtkSpring(customSpring, motion.nativeRefs.gtk4);

  const framerTransitionStr =
    snappy.type === 'spring'
      ? `{ type: "spring", stiffness: ${snappy.stiffness}, damping: ${snappy.damping}, mass: ${snappy.mass} }`
      : `{ type: "tween", duration: ${snappy.duration}, ease: ${JSON.stringify(snappy.ease)} }`;

  const compose = `// ${compName}
// Visual: ${visual.name} | Motion: ${motion.name}${customSpring ? ' (Custom Tuned)' : ''} | Transition: ${transition.label}
val motionSpec = ${composeMotionRef}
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
// Visual: ${visual.name} | Motion: ${motion.name}${customSpring ? ' (Custom Tuned)' : ''} | Transition: ${transition.label}
Button("${compName}") {
    withAnimation(${swiftUiMotionRef}) {
        isActive.toggle()
    }
}
.padding(.horizontal, 16)
.padding(.vertical, 10)
.background(Color(hex: "${visual.tokens.accentBg}"))
.clipShape(RoundedRectangle(cornerRadius: ${visual.tokens.radius}, style: .continuous))`;

  const gtk4 = `// ${compName} (GTK4 / Libadwaita)
// Visual: ${visual.name} | Motion: ${motion.name}${customSpring ? ' (Custom Tuned)' : ''} | Transition: ${transition.label}
AdwSpringParams *params = ${gtkMotionRef};
AdwAnimation *anim = adw_spring_animation_new(
    GTK_WIDGET(target), 0.0, 1.0, params,
    adw_callback_animation_target_new(on_frame, NULL, NULL)
);
adw_animation_play(anim);`;

  const web = `// ${compName} (React + framer-motion)
// Visual: ${visual.name} | Motion: ${motion.name}${customSpring ? ' (Custom Tuned)' : ''} | Transition: ${transition.label}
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

function escapeStr(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

export function generatePlaygroundExport(
  blocks: PlaygroundBlock[],
  format: PlaygroundExportFormat,
  screenName = 'AssembledScreen'
): string {
  const safeName = screenName.replace(/[^A-Za-z0-9]/g, '') || 'AssembledScreen';

  if (format === 'json') {
    return JSON.stringify(
      {
        schema: 'motion-ui-studio/screen-v2',
        screenName,
        exportedAt: '2026-12-26',
        count: blocks.length,
        blocks: blocks.map((b) => ({
          type: b.type,
          label: b.label,
          subtitle: b.subtitle,
          layoutWidth: b.layoutWidth ?? 'full',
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

    const lines: string[] = [];
    let i = 0;
    while (i < blocks.length) {
      const b = blocks[i];
      const next = blocks[i + 1];
      if (b.layoutWidth === 'half' && next?.layoutWidth === 'half') {
        const pair = [b, next]
          .map((item) => {
            const visual = LANGUAGES[item.visualId];
            const motion = item.motionId === 'match' ? visual : LANGUAGES[item.motionId];
            const tr = TRANSITIONS[item.transitionId];
            return `            // ${item.type} — ${visual.shortName} + ${motion.shortName} (${tr.label})
            StudioBlock(
                modifier = Modifier.weight(1f),
                title = "${escapeStr(item.label)}",
                cornerRadius = ${visual.tokens.radius}.dp,
                containerColor = Color(0xFF${visual.tokens.surfaceElevated.replace('#', '').toUpperCase()}),
                motionSpec = ${motion.nativeRefs.compose}
            )`;
          })
          .join('\n');
        lines.push(`        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
${pair}
        }`);
        i += 2;
      } else {
        const visual = LANGUAGES[b.visualId];
        const motion = b.motionId === 'match' ? visual : LANGUAGES[b.motionId];
        const tr = TRANSITIONS[b.transitionId];
        lines.push(`        // ${i + 1}. ${b.type} — Visual: ${visual.shortName}, Motion: ${motion.shortName}, Transition: ${tr.label}
        StudioBlock(
            modifier = Modifier.fillMaxWidth(),
            title = "${escapeStr(b.label)}",
            cornerRadius = ${visual.tokens.radius}.dp,
            containerColor = Color(0xFF${visual.tokens.surfaceElevated.replace('#', '').toUpperCase()}),
            motionSpec = ${motion.nativeRefs.compose}
        )`);
        i += 1;
      }
    }

    return `import androidx.compose.animation.core.spring
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

@Composable
fun ${safeName}() {
    Column(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
${lines.join('\n\n')}
    }
}`;
  }

  if (format === 'swiftui') {
    if (blocks.length === 0) {
      return '// Add blocks to the playground canvas to generate a SwiftUI screen.';
    }

    const lines: string[] = [];
    let i = 0;
    while (i < blocks.length) {
      const b = blocks[i];
      const next = blocks[i + 1];
      if (b.layoutWidth === 'half' && next?.layoutWidth === 'half') {
        const pair = [b, next]
          .map((item) => {
            const visual = LANGUAGES[item.visualId];
            const motion = item.motionId === 'match' ? visual : LANGUAGES[item.motionId];
            return `                StudioBlockView(title: "${escapeStr(item.label)}", radius: ${visual.tokens.radius})
                    .animation(${motion.nativeRefs.swiftui}, value: isActive)`;
          })
          .join('\n');
        lines.push(`            HStack(spacing: 12) {
${pair}
            }`);
        i += 2;
      } else {
        const visual = LANGUAGES[b.visualId];
        const motion = b.motionId === 'match' ? visual : LANGUAGES[b.motionId];
        const tr = TRANSITIONS[b.transitionId];
        lines.push(`            // ${i + 1}. ${b.type} — ${visual.shortName} + ${motion.shortName} (${tr.label})
            StudioBlockView(title: "${escapeStr(b.label)}", radius: ${visual.tokens.radius})
                .animation(${motion.nativeRefs.swiftui}, value: isActive)`);
        i += 1;
      }
    }

    return `import SwiftUI

struct ${safeName}: View {
    @State private var isActive = false

    var body: some View {
        VStack(spacing: 12) {
${lines.join('\n\n')}
        }
        .padding(16)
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
      const spanClass = b.layoutWidth === 'half' ? 'col-span-1' : 'col-span-2';
      return `      <motion.div
        className="${spanClass} p-3"
        initial={${JSON.stringify(tr.initial)}}
        animate={${JSON.stringify(tr.animate)}}
        transition={${trSpec}}
        style={{
          borderRadius: ${visual.tokens.radius},
          background: "${visual.tokens.surfaceElevated}",
          border: "${visual.tokens.borderWidth}px ${visual.tokens.borderStyle} ${visual.tokens.surfaceBorder}",
          color: "${visual.tokens.surfaceText}",
        }}
      >
        {/* ${b.type}: ${b.label} (${visual.shortName} + ${motion.shortName}) */}
        ${b.label}
      </motion.div>`;
    })
    .join('\n');

  return `import { motion } from "framer-motion";

export function ${safeName}() {
  return (
    <div className="grid grid-cols-2 gap-3 p-4">
${jsxBlocks}
    </div>
  );
}`;
}
