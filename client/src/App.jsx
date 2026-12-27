import React from 'react';
import { Route, Routes } from 'react-router-dom';
import { PortfolioPage } from './pages/PortfolioPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ToastContainer } from './components/ToastContainer';
import { AdminLogin } from './admin/AdminLogin';
import { AdminLayout } from './admin/AdminLayout';
import { ProtectedRoute } from './admin/ProtectedRoute';
import { DashboardOverview } from './admin/DashboardOverview';
import { ProfileManager } from './admin/ProfileManager';
import { SkillsManager } from './admin/SkillsManager';
import { ProjectsManager } from './admin/ProjectsManager';
import { CertificationsManager } from './admin/CertificationsManager';
import { ExperienceManager } from './admin/ExperienceManager';
import { EducationManager } from './admin/EducationManager';
import { ResumeManager } from './admin/ResumeManager';
import { AccountSettings } from './admin/AccountSettings';

export default function App() {
  return (
    <>
      <Routes>
        {/* Public Read-Only Portfolio */}
        <Route path="/" element={<PortfolioPage />} />
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />

        {/* Private Admin Login */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Protected Admin Draft Preview */}
        <Route
          path="/admin/preview"
          element={
            <ProtectedRoute>
              <PortfolioPage preview />
            </ProtectedRoute>
          }
        />

        {/* Protected Admin Dashboard */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardOverview />} />
          <Route path="profile" element={<ProfileManager />} />
          <Route path="skills" element={<SkillsManager />} />
          <Route path="projects" element={<ProjectsManager />} />
          <Route path="certifications" element={<CertificationsManager />} />
          <Route path="experience" element={<ExperienceManager />} />
          <Route path="education" element={<EducationManager />} />
          <Route path="resume" element={<ResumeManager />} />
          <Route path="settings" element={<AccountSettings />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <ToastContainer />
    </>
  );
}
