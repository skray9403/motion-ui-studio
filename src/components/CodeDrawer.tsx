import React, { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import type { CatalogItem, ResolvedRecipe } from '../types/designSystem';
import { generateCodeSnippets } from '../data/codeSnippets';

interface CodeDrawerProps {
  item: CatalogItem;
  recipe: ResolvedRecipe;
}

type CodeTab = 'compose' | 'swiftui' | 'gtk4' | 'web';

export const CodeDrawer: React.FC<CodeDrawerProps> = ({ item, recipe }) => {
  const [tab, setTab] = useState<CodeTab>('compose');
  const [copied, setCopied] = useState(false);

  const snippets = generateCodeSnippets(item.id, recipe);
  const code = snippets[tab];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="shell-card overflow-hidden">
      <div
        className="px-4 py-3 flex flex-wrap items-center justify-between gap-2"
        style={{ borderBottom: '1px solid var(--sh-divider)' }}
      >
        <div className="shell-segmented flex flex-wrap items-center gap-0.5" role="tablist" aria-label="Export language">
          {(
            [
              ['compose', 'Kotlin Compose'],
              ['swiftui', 'SwiftUI'],
              ['gtk4', 'GTK4 / Adw'],
              ['web', 'React Motion'],
            ] as [CodeTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              data-active={tab === id}
              onClick={() => setTab(id)}
              className="shell-segmented-item px-3 py-1 text-xs"
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-live="polite"
          className="shell-btn-tonal px-3.5 py-1.5 text-xs flex items-center gap-1.5"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-[#34d399]" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy Code'}
        </button>
      </div>

      <pre
        className="p-4 text-[11px] leading-relaxed font-mono overflow-x-auto"
        style={{ background: 'var(--sh-surface-lowest)', color: 'var(--sh-text)' }}
      >
        <code>{code}</code>
      </pre>

      <div
        className="px-4 py-3 flex flex-wrap items-center gap-2 text-[11px]"
        style={{ borderTop: '1px solid var(--sh-divider)', color: 'var(--sh-text-muted)' }}
      >
        <span className="font-semibold" style={{ color: 'var(--sh-text)' }}>
          Verified OSS Libraries:
        </span>
        {item.libs.map((lib) => (
          <a
            key={lib.name}
            href={lib.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 transition-colors hover:brightness-110"
            style={{
              background: 'var(--sh-surface-high)',
              color: 'var(--sh-primary)',
              borderRadius: 'var(--sh-radius-control)',
            }}
          >
            {lib.name}
            <ExternalLink className="h-2.5 w-2.5" />
          </a>
        ))}
      </div>
    </div>
  );
};
