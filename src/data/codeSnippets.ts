import type {
  CustomSpringOverride,
  PlaygroundBlock,
  ResolvedRecipe,
} from '../types/designSystem';
import { computeDampingRatio } from '../engine/springMath';
import { CATALOG_ITEMS } from './catalog';
import { LANGUAGES } from './languages';
import { TRANSITIONS } from './transitions';

function formatHexForCompose(hex: string): string {
  const clean = hex.replace('#', '').toUpperCase();
  if (clean.length === 6) return `0xFF${clean}`;
  return '0xFF1F2534';
}

export function generateCodeSnippets(
  itemId: string,
  recipe: ResolvedRecipe
): Record<'compose' | 'swiftui' | 'gtk4' | 'web', string> {
  const item = CATALOG_ITEMS.find((i) => i.id === itemId);
  const compName = item ? item.name : itemId;
  const { visual, motion, transition, customSpring } = recipe;
  const snappy = motion.physics.snappy;

  const activeK = customSpring?.stiffness ?? (snappy.type === 'spring' ? snappy.stiffness : 400);
  const activeC = customSpring?.damping ?? (snappy.type === 'spring' ? snappy.damping : 30);
  const activeM = customSpring?.mass ?? (snappy.type === 'spring' ? snappy.mass : 1);
  const zetaInfo = computeDampingRatio(activeK, activeC, activeM);

  const composeMotionRef = customSpring
    ? `spring(dampingRatio = ${zetaInfo.zeta.toFixed(2)}f, stiffness = ${activeK}f)`
    : motion.nativeRefs.compose;

  const swiftuiMotionRef = customSpring
    ? `.interpolatingSpring(mass: ${activeM.toFixed(1)}, stiffness: ${activeK}, damping: ${activeC})`
    : motion.nativeRefs.swiftui;

  const gtk4MotionRef = customSpring
    ? `adw_spring_params_new(${zetaInfo.zeta.toFixed(2)}, ${activeM.toFixed(1)}, ${activeK}.0)`
    : motion.nativeRefs.gtk4;

  const framerTransitionStr = customSpring
    ? `{ type: "spring", stiffness: ${customSpring.stiffness}, damping: ${customSpring.damping}, mass: ${customSpring.mass} }`
    : snappy.type === 'spring'
    ? `{ type: "spring", stiffness: ${snappy.stiffness}, damping: ${snappy.damping}, mass: ${snappy.mass} }`
    : `{ type: "tween", duration: ${snappy.duration}, ease: ${JSON.stringify(snappy.ease)} }`;

  const motionLabel = customSpring
    ? `${motion.name} (Tuned: k=${activeK}, c=${activeC}, m=${activeM.toFixed(1)}, ζ=${zetaInfo.zeta.toFixed(2)})`
    : motion.name;

  const compose = `// ${compName}
// Visual: ${visual.name} | Motion: ${motionLabel} | Transition: ${transition.label}
val motionSpec = ${composeMotionRef}
val cornerRadius = ${visual.tokens.radius}.dp

Surface(
    shape = RoundedCornerShape(cornerRadius),
    color = Color(${formatHexForCompose(visual.tokens.surfaceElevated)}),
    border = BorderStroke(${visual.tokens.borderWidth}.dp, Color(${formatHexForCompose(visual.tokens.surfaceBorder)}))
) {
    // Animate state & ${transition.label} transition using motionSpec
    AnimatedContent(targetState = active, transitionSpec = {
        fadeIn(motionSpec) togetherWith fadeOut(motionSpec)
    }) { state ->
        Text("${compName}", color = Color(${formatHexForCompose(visual.tokens.surfaceText)}))
    }
}`;

  const swiftui = `// ${compName}
// Visual: ${visual.name} | Motion: ${motionLabel} | Transition: ${transition.label}
Button("${compName}") {
    withAnimation(${swiftuiMotionRef}) {
        isActive.toggle()
    }
}
.padding(.horizontal, 16)
.padding(.vertical, 10)
.background(Color(hex: "${visual.tokens.accentBg}"))
.clipShape(RoundedRectangle(cornerRadius: ${visual.tokens.radius}, style: .continuous))`;

  const gtk4 = `// ${compName} (GTK4 / Libadwaita)
// Visual: ${visual.name} | Motion: ${motionLabel} | Transition: ${transition.label}
AdwSpringParams *params = ${gtk4MotionRef};
AdwAnimation *anim = adw_spring_animation_new(
    GTK_WIDGET(target), 0.0, 1.0, params,
    adw_callback_animation_target_new(on_frame, NULL, NULL)
);
adw_animation_play(anim);`;

  const web = `// ${compName} (React + framer-motion)
// Visual: ${visual.name} | Motion: ${motionLabel} | Transition: ${transition.label}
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

export type PlaygroundExportPlatform = 'compose' | 'swiftui' | 'web' | 'json';

export function generatePlaygroundCode(
  blocks: PlaygroundBlock[],
  platform: PlaygroundExportPlatform,
  customSpring?: CustomSpringOverride
): string {
  if (platform === 'json') {
    return JSON.stringify(
      {
        schema: 'motion-ui-studio/screen-v2',
        exportedAt: '2026-12-26',
        count: blocks.length,
        customSpring: customSpring ?? null,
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

  if (platform === 'compose') {
    if (blocks.length === 0) {
      return '// Add blocks to the playground canvas to generate a Jetpack Compose screen.';
    }
    const tunedHeader = customSpring
      ? (() => {
          const z = computeDampingRatio(customSpring.stiffness, customSpring.damping, customSpring.mass);
          return `// Global Tuned Spring Override: k=${customSpring.stiffness}, c=${customSpring.damping}, m=${customSpring.mass.toFixed(1)}, ζ=${z.zeta.toFixed(2)}\n`;
        })()
      : '';

    const rows = blocks
      .map((b, idx) => {
        const visual = LANGUAGES[b.visualId];
        const motion = b.motionId === 'match' ? visual : LANGUAGES[b.motionId];
        const tr = TRANSITIONS[b.transitionId];
        const widthWeight = b.layoutWidth === 'half' ? '0.5f' : '1f';
        const motionRef = customSpring
          ? (() => {
              const z = computeDampingRatio(customSpring.stiffness, customSpring.damping, customSpring.mass);
              return `spring(dampingRatio = ${z.zeta.toFixed(2)}f, stiffness = ${customSpring.stiffness}f)`;
            })()
          : motion.nativeRefs.compose;
        return `    // ${idx + 1}. ${b.type} (${b.layoutWidth ?? 'full'}) — Visual: ${visual.shortName}, Motion: ${motion.shortName}, Transition: ${tr.label}
    Surface(
        modifier = Modifier.fillMaxWidth(${widthWeight}),
        shape = RoundedCornerShape(${visual.tokens.radius}.dp),
        color = Color(${formatHexForCompose(visual.tokens.surfaceElevated)}),
        tonalElevation = 2.dp
    ) {
        StudioBlock(
            title = "${b.label}",
            motionSpec = ${motionRef}
        )
    }`;
      })
      .join('\n\n');

    return `${tunedHeader}import androidx.compose.animation.core.spring
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

@Composable
fun GeneratedScreen() {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
${rows}
    }
}`;
  }

  if (platform === 'swiftui') {
    if (blocks.length === 0) {
      return '// Add blocks to the playground canvas to generate a SwiftUI screen.';
    }
    const items = blocks
      .map((b, idx) => {
        const visual = LANGUAGES[b.visualId];
        const motion = b.motionId === 'match' ? visual : LANGUAGES[b.motionId];
        const spec = motion.physics.snappy;
        const k = customSpring?.stiffness ?? (spec.type === 'spring' ? spec.stiffness : 400);
        const c = customSpring?.damping ?? (spec.type === 'spring' ? spec.damping : 30);
        const m = customSpring?.mass ?? (spec.type === 'spring' ? spec.mass : 1);
        const widthComment = b.layoutWidth === 'half' ? 'half-width column' : 'full-width';
        return `            // ${idx + 1}. ${b.type} (${widthComment}) — ${visual.shortName} + ${motion.shortName}
            Text("${b.label}")
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(12)
                .background(Color(hex: "${visual.tokens.surfaceElevated}"))
                .clipShape(RoundedRectangle(cornerRadius: ${visual.tokens.radius}, style: .continuous))
                .animation(.interpolatingSpring(mass: ${m.toFixed(1)}, stiffness: ${k}, damping: ${c}), value: isAnimating)`;
      })
      .join('\n\n');

    return `import SwiftUI

struct GeneratedScreen: View {
    @State private var isAnimating = false

    var body: some View {
        ScrollView {
            VStack(spacing: 12) {
${items}
            }
            .padding(16)
        }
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
      const trSpec = customSpring
        ? `{ type: "spring", stiffness: ${customSpring.stiffness}, damping: ${customSpring.damping}, mass: ${customSpring.mass} }`
        : spec.type === 'spring'
        ? `{ type: "spring", stiffness: ${spec.stiffness}, damping: ${spec.damping}, mass: ${spec.mass} }`
        : `{ type: "tween", duration: ${spec.duration}, ease: ${JSON.stringify(spec.ease)} }`;
      const spanClass = b.layoutWidth === 'half' ? 'col-span-1' : 'col-span-2';
      return `      <motion.div
        className="${spanClass} p-3"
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

export function GeneratedScreen() {
  return (
    <div className="grid grid-cols-2 gap-3 p-4">
${jsxBlocks}
    </div>
  );
}`;
}

export function generatePlaygroundExport(
  blocks: PlaygroundBlock[],
  format: 'json' | 'compose' | 'web'
): string {
  return generatePlaygroundCode(blocks, format);
}
