
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute from "./components/auth/ProtectedRoute";

import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import PartnersPage from "./pages/PartnersPage";
import ContactsPage from "./pages/ContactsPage";
import TargetListsPage from "./pages/TargetListsPage";
import CollaborationsPage from "./pages/CollaborationsPage";
import ImportsPage from "./pages/ImportsPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import SettingsPage from "./pages/SettingsPage";
import PartnerDetailsPage from "./pages/PartnerDetailsPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public route */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/partners" element={<PartnersPage />} />
            <Route path="/contacts" element={<ContactsPage />} />
            <Route path="/target-lists" element={<TargetListsPage />} />
            <Route path="/collaborations" element={<CollaborationsPage />} />
            <Route path="/imports" element={<ImportsPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/partners/:id" element={<PartnerDetailsPage />} />
          </Route>
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
