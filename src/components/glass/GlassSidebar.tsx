import React from 'react';
import { Compass, Plus } from 'lucide-react';
import { GlassButton } from './GlassButton';
import { GlassIconButton } from './GlassIconButton';

export interface GlassNavItem {
  id: string;
  label: string;
  path: string;
  icon: React.ReactNode;
}

export interface GlassSidebarProps {
  items: GlassNavItem[];
  activePath: string;
  onSelect: (path: string) => void;
  onNewTrip: () => void;
  className?: string;
}

export const GlassSidebar: React.FC<GlassSidebarProps> = ({
  items,
  activePath,
  onSelect,
  onNewTrip,
  className = '',
}) => {
  return (
    <aside
      aria-label="Sidebar navigation"
      className={[
        'tm-glass-surface w-[240px] shrink-0 rounded-[32px] p-5 flex flex-col justify-between gap-6',
        'h-[calc(100dvh-32px)] sticky top-4 self-start',
        className,
      ].join(' ')}
    >
      <div className="flex flex-col gap-6 min-w-0">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => onSelect('/trips')}
          className="flex items-center gap-3 px-2 py-1 text-left rounded-2xl min-h-[44px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tm-accent)]"
        >
          <span
            className="inline-flex items-center justify-center w-10 h-10 rounded-[14px] shrink-0"
            style={{
              backgroundColor: 'var(--tm-accent-tint)',
              color: 'var(--tm-accent)',
              border: '1px solid var(--tm-accent-tint-border)',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.25)',
            }}
          >
            <Compass size={22} strokeWidth={2} />
          </span>
          <span
            className="text-[20px] font-extrabold tracking-[-0.03em] text-[var(--tm-text)] whitespace-nowrap"
            style={{ fontFamily: 'var(--tm-font-heading)' }}
          >
            Tripmate
          </span>
        </button>

        {/* Primary Action */}
        <GlassButton
          variant="primary"
          size="md"
          fullWidth
          startIcon={<Plus size={18} strokeWidth={2.25} />}
          onClick={onNewTrip}
        >
          New trip
        </GlassButton>

        {/* Nav Links */}
        <nav aria-label="Main navigation" className="flex flex-col gap-1.5">
          {items.map((item) => {
            const isActive = activePath.startsWith(item.path);
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelect(item.path)}
                style={
                  isActive
                    ? {
                        backgroundColor: 'var(--tm-accent-tint)',
                        color: 'var(--tm-accent)',
                        border: '1px solid var(--tm-accent-tint-border)',
                        boxShadow:
                          'inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 4px 14px rgba(10, 15, 30, 0.06)',
                      }
                    : {
                        border: '1px solid transparent',
                      }
                }
                className={[
                  'flex items-center gap-3.5 min-h-[46px] px-4 rounded-full text-[14px] whitespace-nowrap cursor-pointer',
                  'transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.98]',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tm-accent)]',
                  isActive
                    ? 'font-bold'
                    : 'font-semibold text-[var(--tm-text-secondary)] hover:text-[var(--tm-text)] hover:bg-[var(--tm-glass-fill)]',
                ].join(' ')}
              >
                <span className="inline-flex items-center justify-center shrink-0">
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="px-2 text-[11px] font-semibold text-[var(--tm-text-secondary)] opacity-75">
        Offline-ready PWA
      </div>
    </aside>
  );
};

export interface GlassIconRailProps {
  items: GlassNavItem[];
  activePath: string;
  onSelect: (path: string) => void;
  onNewTrip: () => void;
  className?: string;
}

export const GlassIconRail: React.FC<GlassIconRailProps> = ({
  items,
  activePath,
  onSelect,
  onNewTrip,
  className = '',
}) => {
  return (
    <aside
      aria-label="Rail navigation"
      className={[
        'tm-glass-surface w-[88px] shrink-0 rounded-[32px] py-5 px-2.5 flex flex-col items-center justify-between gap-6',
        'h-[calc(100dvh-32px)] sticky top-4 self-start',
        className,
      ].join(' ')}
    >
      <div className="flex flex-col items-center gap-5 w-full">
        {/* Brand Emblem */}
        <button
          type="button"
          aria-label="Tripmate Trips"
          onClick={() => onSelect('/trips')}
          className="inline-flex items-center justify-center w-[44px] h-[44px] rounded-[16px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tm-accent)]"
          style={{
            backgroundColor: 'var(--tm-accent-tint)',
            color: 'var(--tm-accent)',
            border: '1px solid var(--tm-accent-tint-border)',
            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.25)',
          }}
        >
          <Compass size={22} strokeWidth={2} />
        </button>

        {/* New trip action */}
        <GlassIconButton
          variant="accent"
          aria-label="New trip"
          title="New trip"
          onClick={onNewTrip}
        >
          <Plus size={22} strokeWidth={2.25} />
        </GlassIconButton>

        {/* Rail Nav Items */}
        <nav aria-label="Main navigation" className="flex flex-col items-center gap-2 w-full">
          {items.map((item) => {
            const isActive = activePath.startsWith(item.path);
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                title={item.label}
                onClick={() => onSelect(item.path)}
                style={
                  isActive
                    ? {
                        backgroundColor: 'var(--tm-accent-tint)',
                        color: 'var(--tm-accent)',
                        border: '1px solid var(--tm-accent-tint-border)',
                        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.25)',
                      }
                    : {
                        border: '1px solid transparent',
                      }
                }
                className={[
                  'flex flex-col items-center justify-center gap-1 w-full min-h-[54px] py-1.5 px-1 rounded-[20px] cursor-pointer',
                  'transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.95]',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tm-accent)]',
                  isActive
                    ? 'font-bold'
                    : 'font-semibold text-[var(--tm-text-secondary)] hover:text-[var(--tm-text)] hover:bg-[var(--tm-glass-fill)]',
                ].join(' ')}
              >
                <span className="inline-flex items-center justify-center">{item.icon}</span>
                <span className="text-[10px] leading-none tracking-[0.01em] whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};
