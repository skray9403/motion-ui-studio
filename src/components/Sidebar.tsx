import React from 'react';
import { Search } from 'lucide-react';
import type { CatalogItem } from '../types/designSystem';

interface SidebarProps {
  items: CatalogItem[];
  selectedId: string;
  search: string;
  onSearchChange: (q: string) => void;
  onSelect: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  items,
  selectedId,
  search,
  onSearchChange,
  onSelect,
}) => {
  const q = search.trim().toLowerCase();
  const filtered = q
    ? items.filter(
        (i) => i.name.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q)
      )
    : items;

  const components = filtered.filter((i) => i.kind === 'component');
  const motions = filtered.filter((i) => i.kind === 'motion');

  const renderGroup = (title: string, list: CatalogItem[]) => {
    if (list.length === 0) return null;
    return (
      <div className="space-y-1">
        <div
          className="px-3.5 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: 'var(--sh-text-muted)' }}
        >
          {title} · {list.length}
        </div>
        {list.map((item) => {
          const active = item.id === selectedId;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'true' : undefined}
              onClick={() => onSelect(item.id)}
              style={{
                borderRadius: 'var(--sh-radius-nav)',
                background: active ? 'var(--sh-secondary-container)' : 'transparent',
                color: active ? 'var(--sh-on-secondary-container)' : 'var(--sh-text)',
              }}
              className={`w-full text-left px-3.5 py-2.5 text-[13px] transition-colors flex items-center justify-between ${
                active ? 'font-semibold' : 'font-normal hover:bg-white/5'
              }`}
            >
              <span className="truncate">{item.name}</span>
              <span
                className="text-[10px] font-mono ml-2 shrink-0"
                style={{ opacity: active ? 0.85 : 0.45 }}
              >
                {item.motionRole}
              </span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <aside className="shell-card w-full md:w-64 shrink-0 p-3 space-y-3">
      <div className="relative">
        <Search
          aria-hidden="true"
          className="h-3.5 w-3.5 absolute left-3.5 top-1/2 -translate-y-1/2"
          style={{ color: 'var(--sh-text-muted)' }}
        />
        <input
          type="search"
          aria-label="Search elements"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search elements…"
          style={{ borderRadius: 'var(--sh-radius-control)' }}
          className="shell-input w-full pl-9 pr-3.5 py-2 text-xs"
        />
      </div>

      <nav
        aria-label="Component and motion catalog"
        className="space-y-3 max-h-[260px] md:max-h-[calc(100vh-180px)] overflow-y-auto pr-0.5"
      >
        {renderGroup('Components', components)}
        {renderGroup('Motion Primitives', motions)}
        {filtered.length === 0 && (
          <div className="text-xs px-3.5 py-4" style={{ color: 'var(--sh-text-muted)' }}>
            No matching elements.
          </div>
        )}
      </nav>
    </aside>
  );
};
