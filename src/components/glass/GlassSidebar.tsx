import React from 'react';
import { Compass, Plus } from 'lucide-react';
import { GlassButton } from './GlassButton';
import { GlassIconButton } from './GlassIconButton';
import { GlassIconTile } from './GlassIconTile';

/**
 * EL-12 Sidebar/Rail
 * Uses tripmate-theme.css `.sidebar`, `.rail`, `.glass`, `.nav-item`, `.nav-item.on`.
 */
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
        'sidebar glass shrink-0 flex flex-col justify-between gap-6',
        'h-[calc(100dvh-56px)] sticky top-[28px] self-start',
        className,
      ].join(' ')}
    >
      <div className="flex flex-col gap-5 min-w-0">
        {/* Brand Header */}
        <button
          type="button"
          onClick={() => onSelect('/trips')}
          className="flex items-center gap-3 px-1.5 py-1 text-left min-h-[44px] cursor-pointer"
        >
          <GlassIconTile>
            <Compass size={20} strokeWidth={2} />
          </GlassIconTile>
          <span className="section tracking-[-0.02em] text-[var(--t)] whitespace-nowrap">
            Tripmate
          </span>
        </button>

        {/* Primary Action (EL-01) */}
        <GlassButton
          variant="primary"
          fullWidth
          startIcon={<Plus size={18} strokeWidth={2} />}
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
                className={['nav-item w-full text-left cursor-pointer', isActive ? 'on' : '']
                  .filter(Boolean)
                  .join(' ')}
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

      <div className="label px-2">Offline-ready PWA</div>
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
        'sidebar rail glass shrink-0 flex flex-col items-center justify-between gap-5',
        'h-[calc(100dvh-40px)] sticky top-[20px] self-start',
        className,
      ].join(' ')}
    >
      <div className="flex flex-col items-center gap-4 w-full">
        {/* Brand Emblem (EL-14) */}
        <button
          type="button"
          aria-label="Tripmate Trips"
          onClick={() => onSelect('/trips')}
          className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] cursor-pointer"
        >
          <GlassIconTile>
            <Compass size={20} strokeWidth={2} />
          </GlassIconTile>
        </button>

        {/* New trip action (EL-08) */}
        <GlassIconButton
          variant="accent"
          aria-label="New trip"
          title="New trip"
          onClick={onNewTrip}
        >
          <Plus size={20} strokeWidth={2} />
        </GlassIconButton>

        {/* Rail Nav Items */}
        <nav aria-label="Main navigation" className="flex flex-col items-center gap-1.5 w-full">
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
                className={[
                  'nav-item w-full flex-col justify-center gap-1 text-center cursor-pointer',
                  isActive ? 'on' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <span className="inline-flex items-center justify-center">{item.icon}</span>
                <span className="text-[11px] leading-none whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};

export const EL12Sidebar = GlassSidebar;
export const EL12Rail = GlassIconRail;
