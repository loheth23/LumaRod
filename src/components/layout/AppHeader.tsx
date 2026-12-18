import { Link } from 'react-router-dom';
import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { CORRIDOR_PROFILES, SIMULATED_NOTICE } from '../../data/roadSimulationData';
import { StatusBadge } from '../ui/Badge';
import { ButtonLink } from '../ui/Button';

interface AppHeaderProps {
  selectedCorridorId: string;
  onSelectCorridor: (corridorId: string) => void;
  sidebarCollapsed: boolean;
  onToggleCollapse: () => void;
  onToggleMobileMenu: () => void;
}

export function AppHeader({
  selectedCorridorId,
  onSelectCorridor,
  sidebarCollapsed,
  onToggleCollapse,
  onToggleMobileMenu,
}: AppHeaderProps) {
  return (
    <header className="lr-console-header">
      <div className="lr-console-header__left">
        <button
          type="button"
          className="lr-icon-btn lr-mobile-menu-btn"
          onClick={onToggleMobileMenu}
          aria-label="Open module navigation"
        >
          <Menu size={18} />
        </button>

        <button
          type="button"
          className="lr-icon-btn lr-collapse-btn"
          onClick={onToggleCollapse}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>

        <Link to="/" className="lr-console-brand">
          <span className="mark" data-mark="stack" aria-hidden="true" />
          <span>LumaRoad Console</span>
        </Link>
      </div>

      <div className="lr-console-header__right">
        {selectedCorridorId && <>
        <label htmlFor="corridor-switcher" className="sr-only">
          Active corridor
        </label>
        <select
          id="corridor-switcher"
          className="lr-select"
          value={selectedCorridorId}
          onChange={(e) => onSelectCorridor(e.target.value)}
        >
          {CORRIDOR_PROFILES.map((corridor) => (
            <option key={corridor.id} value={corridor.id}>
              {corridor.code} · {corridor.name}
            </option>
          ))}
        </select>

        <StatusBadge tone="simulated" label="Simulated telemetry" title-data={SIMULATED_NOTICE} />
        </>}

        <ButtonLink to="/" variant="secondary" size="sm">
          Product overview
        </ButtonLink>
      </div>
    </header>
  );
}
