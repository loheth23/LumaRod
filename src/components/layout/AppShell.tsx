import { useState, type ReactNode } from 'react';
import { AppHeader } from './AppHeader';
import { AppSidebar } from './AppSidebar';

interface AppShellProps {
  selectedCorridorId: string;
  onSelectCorridor: (corridorId: string) => void;
  children: ReactNode;
}

export function AppShell({
  selectedCorridorId,
  onSelectCorridor,
  children,
}: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="lr-console">
      <AppHeader
        selectedCorridorId={selectedCorridorId}
        onSelectCorridor={onSelectCorridor}
        sidebarCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />

      <div className={`lr-console-shell ${sidebarCollapsed ? 'is-collapsed' : ''}`}>
        <AppSidebar
          collapsed={sidebarCollapsed}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
        <main id="top" className="lr-console-main">
          {children}
        </main>
      </div>
    </div>
  );
}
