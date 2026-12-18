import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { SessionGate } from './auth/SessionGate';
import { AuthPage } from './auth/AuthPage';

import { AppShell } from './components/layout/AppShell';
import { lazy } from 'react';
const DashboardPage = lazy(async () => ({ default: (await import('./pages/DashboardPage')).DashboardPage }));
const LivePage = lazy(() => import('./live/LivePage'));

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route element={<SessionGate />}>
          {(['login', 'register', 'forgot-password', 'reset-password', 'auth/callback'] as const).map(mode =>
            <Route key={mode} path={'/' + mode} element={<AuthPage key={mode} mode={mode} />} />
          )}
          <Route element={<AppShell />}>
          <Route path="/app/live" element={<LivePage />} />
          <Route path="/app" element={<DashboardPage moduleId="overview" />} />
          {(['mine', 'flood', 'corridor', 'hazards', 'lighting', 'signals', 'dispatch', 'reports'] as const).map(moduleId =>
            <Route key={moduleId} path={'/app/' + moduleId} element={<DashboardPage moduleId={moduleId} />} />
          )}
          <Route path="/app/*" element={<Navigate to="/app" replace />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
