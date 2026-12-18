import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';

import { lazy, Suspense } from 'react';
const LivePage = lazy(() => import('./live/LivePage'));

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/app/live" element={<Suspense fallback="Loading map…"><LivePage /></Suspense>} />
        <Route path="/" element={<LandingPage />} />
        <Route path="/app" element={<DashboardPage moduleId="overview" />} />
        <Route path="/app/corridor" element={<DashboardPage moduleId="corridor" />} />
        <Route path="/app/hazards" element={<DashboardPage moduleId="hazards" />} />
        <Route path="/app/lighting" element={<DashboardPage moduleId="lighting" />} />
        <Route path="/app/signals" element={<DashboardPage moduleId="signals" />} />
        <Route path="/app/dispatch" element={<DashboardPage moduleId="dispatch" />} />
        <Route path="/app/reports" element={<DashboardPage moduleId="reports" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
