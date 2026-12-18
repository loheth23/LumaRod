import { NavLink } from 'react-router-dom';
import { useState } from 'react';
import { auth } from '../../live/api';
import {
  Activity,
  AlertTriangle,
  ClipboardCheck,
  FileBarChart2,
  GitFork,
  Lightbulb,
  LogOut,
  Map as MapIcon,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { SIMULATED_NOTICE } from '../../data/roadSimulationData';

interface SidebarItem {
  to: string;
  label: string;
  icon: ComponentType<{ size?: number }>;
  end?: boolean;
}

const CONSOLE_NAV_ITEMS: SidebarItem[] = [
  { to: '/app/live', label: 'Live hazards', icon: MapIcon },
  { to: '/app', label: 'Command overview', icon: Activity, end: true },
  { to: '/app/corridor', label: 'Corridor twin', icon: MapIcon },
  { to: '/app/hazards', label: 'Hazard vision', icon: AlertTriangle },
  { to: '/app/lighting', label: 'Lighting grid', icon: Lightbulb },
  { to: '/app/signals', label: 'Signal flow', icon: GitFork },
  { to: '/app/dispatch', label: 'Dispatch ops', icon: ClipboardCheck },
  { to: '/app/reports', label: 'Audit reports', icon: FileBarChart2 },
];

interface AppSidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AppSidebar({ collapsed, mobileOpen, onCloseMobile }: AppSidebarProps) {
  const [error, setError] = useState(false);
  return (
    <>
      <div
        className={`lr-sidebar-backdrop ${mobileOpen ? 'is-open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside
        className={`lr-sidebar ${mobileOpen ? 'is-mobile-open' : ''}`}
        aria-label="LumaRoad modules"
      >
        <div className="lr-sidebar__group">
          {!collapsed && <p className="lr-sidebar__label">Operations modules</p>}
          {CONSOLE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `lr-sidebar__link ${isActive ? 'is-active' : ''}`
                }
                title={collapsed ? item.label : undefined}
              >
                <Icon size={18} />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
          <button className="lr-sidebar__link" aria-label="Sign out" title="Sign out"
            onClick={async () => {
              try { setError(!!(await auth!.signOut({scope:'local'})).error) }
              catch { setError(true) }
            }}>
            <LogOut size={18}/>{!collapsed && 'Sign out'}
          </button>
          {error && <span role="alert">Sign out failed. Retry.</span>}
        </div>

        {!collapsed && (
          <div className="lr-sidebar__foot">
            <span className="t-label">Simulation mode</span>
            <p className="t-small muted">{SIMULATED_NOTICE}.</p>
          </div>
        )}
      </aside>
    </>
  );
}
