import React from 'react';
import { Columns2, Gauge, Layers, LayoutGrid } from 'lucide-react';
import type { SpeedFactor } from '../types/designSystem';

export type AppMode = 'library' | 'playground';
export type ShellDesign = 'm3e' | 'apple';

interface TopBarProps {
  shell: ShellDesign;
  onShellChange: (s: ShellDesign) => void;
  mode: AppMode;
  onModeChange: (m: AppMode) => void;
  compareMode: boolean;
  onCompareToggle: () => void;
  speed: SpeedFactor;
  onSpeedChange: (s: SpeedFactor) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  shell,
  onShellChange,
  mode,
  onModeChange,
  compareMode,
  onCompareToggle,
  speed,
  onSpeedChange,
}) => {
  return (
    <header
      className="sticky top-0 z-40 backdrop-blur-md"
      style={{
        background: shell === 'm3e' ? 'rgba(17, 19, 24, 0.94)' : 'rgba(28, 28, 30, 0.88)',
        borderBottom: '1px solid var(--sh-divider)',
      }}
    >
      <div className="mx-auto max-w-[1440px] px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div
            className="h-9 w-9 flex items-center justify-center text-xs font-bold"
            style={{
              background: 'var(--sh-primary-container)',
              color: 'var(--sh-on-primary-container)',
              borderRadius: shell === 'm3e' ? '14px' : '10px',
            }}
          >
            UI
          </div>
          <div>
            <div className="text-[15px] font-semibold leading-tight" style={{ color: 'var(--sh-text)' }}>
              Motion &amp; UI Studio
            </div>
            <div className="text-[11px] mt-0.5" style={{ color: 'var(--sh-text-muted)' }}>
              {shell === 'm3e' ? 'Material 3 Expressive Shell' : 'Apple HIG Shell'}
            </div>
          </div>
        </div>

        {/* Mode Segmented Switch */}
        <div className="shell-segmented flex items-center gap-0.5">
          <button
            type="button"
            data-active={mode === 'library'}
            onClick={() => onModeChange('library')}
            className="shell-segmented-item px-3.5 py-1.5 text-xs flex items-center gap-1.5"
          >
            <Layers className="h-3.5 w-3.5" />
            Library &amp; Mix
          </button>
          <button
            type="button"
            data-active={mode === 'playground'}
            onClick={() => onModeChange('playground')}
            className="shell-segmented-item px-3.5 py-1.5 text-xs flex items-center gap-1.5"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            UI/UX Playground
          </button>
        </div>

        {/* Right Controls: Shell Theme (M3E / Apple HIG), Compare, Speed */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="shell-segmented flex items-center gap-0.5" role="group" aria-label="App Shell Design">
            <button
              type="button"
              data-active={shell === 'm3e'}
              onClick={() => onShellChange('m3e')}
              className="shell-segmented-item px-2.5 py-1 text-[11px]"
            >
              Google M3E
            </button>
            <button
              type="button"
              data-active={shell === 'apple'}
              onClick={() => onShellChange('apple')}
              className="shell-segmented-item px-2.5 py-1 text-[11px]"
            >
              Apple HIG
            </button>
          </div>

          {mode === 'library' && (
            <button
              type="button"
              onClick={onCompareToggle}
              className={`px-3.5 py-1.5 text-xs flex items-center gap-1.5 ${
                compareMode ? 'shell-btn-tonal-active' : 'shell-btn-tonal'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" />
              {compareMode ? 'Compare: ON' : 'Compare 2'}
            </button>
          )}

          <div className="shell-segmented flex items-center gap-0.5">
            <Gauge className="h-3.5 w-3.5 ml-2 mr-1" style={{ color: 'var(--sh-text-muted)' }} />
            {([1, 0.5, 0.25] as SpeedFactor[]).map((s) => (
              <button
                key={s}
                type="button"
                data-active={speed === s}
                onClick={() => onSpeedChange(s)}
                className="shell-segmented-item px-2 py-1 text-[11px] font-mono"
              >
                {s}×
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};
