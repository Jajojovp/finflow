import React from 'react';
import { useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import clsx from 'clsx';
import { useData } from '../../context/DataContext';
import { WORKSPACES } from '../../services/core/WorkspaceData';
import { useIsMobile } from '../../hooks/useMediaQuery';

const TITLES = {
  '/dashboard': 'Dashboard',
  '/analysis': 'Financial Analysis',
  '/forecast': 'Forecasting',
  '/settings': 'Settings',
  '/operations': 'Operations',
};

/**
 * Navbar — top bar with page title, search and notification icons.
 *
 * @param {{ onMenuClick?: () => void, menuTriggerRef?: React.RefObject }} props
 */
export default function Navbar({ onMenuClick, menuTriggerRef }) {
  const location = useLocation();
  const {workspace,selectWorkspace} = useData();
  const isMobile = useIsMobile();
  const title = TITLES[location.pathname] || 'FinFlow';

  return (
    <header className="h-16 bg-bg-surface border-b border-border flex items-center justify-between gap-2 px-2 sm:px-4 sticky top-0 z-20">
      <div className="flex items-center gap-2 min-w-0">
        {isMobile && (
          <button
            ref={menuTriggerRef}
            type="button"
            onClick={onMenuClick}
            aria-label="Open menu"
            className="p-2 rounded-md text-text-muted hover:bg-bg-hover"
          >
            <Menu size={20} />
          </button>
        )}
        <h1 className={clsx('font-display font-semibold text-text truncate', isMobile ? 'text-base' : 'text-lg')}>
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <select aria-label="Workspace" value={workspace} onChange={e=>selectWorkspace(e.target.value)} className="max-w-[130px] sm:max-w-[180px] bg-bg border border-border text-text rounded p-2 text-sm">{Object.entries(WORKSPACES).map(([id,p])=><option value={id} key={id}>{p.name}</option>)}</select>
        <div className="w-8 h-8 rounded-full bg-primary/20 text-primary-light text-sm font-semibold flex items-center justify-center ml-1">
          {workspace==='demo'?'D':workspace==='sysora'?'S':'T'}
        </div>
      </div>
    </header>
  );
}
