import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { SitesPage } from '../features/sites/SitesPage';
import { SiteDetailPage } from '../features/sites/SiteDetailPage';
import { TanksPage } from '../features/equipment/TanksPage';
import { TankDetailPage } from '../features/equipment/TankDetailPage';
import { TankFormPage } from '../features/equipment/TankFormPage';
import { WellsPage } from '../features/equipment/WellsPage';
import { WellDetailPage } from '../features/equipment/WellDetailPage';
import { WellFormPage } from '../features/equipment/WellFormPage';
import { AssociationsPage } from '../features/associations/AssociationsPage';
import { AnalyticsPage } from '../features/analytics/AnalyticsPage';
import { AdministrationPage } from '../features/administration/AdministrationPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="sites" element={<SitesPage />} />
        <Route path="sites/:siteId" element={<SiteDetailPage />} />
        <Route path="equipment/tanks" element={<TanksPage />} />
        <Route path="equipment/tanks/new" element={<TankFormPage />} />
        <Route path="equipment/tanks/:tankId" element={<TankDetailPage />} />
        <Route path="equipment/tanks/:tankId/edit" element={<TankFormPage />} />
        <Route path="equipment/wells" element={<WellsPage />} />
        <Route path="equipment/wells/new" element={<WellFormPage />} />
        <Route path="equipment/wells/:wellId" element={<WellDetailPage />} />
        <Route path="equipment/wells/:wellId/edit" element={<WellFormPage />} />
        <Route path="associations" element={<AssociationsPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="administration" element={<AdministrationPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
