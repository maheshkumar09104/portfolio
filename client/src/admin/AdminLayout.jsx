import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Award,
  Briefcase,
  ExternalLink,
  Eye,
  FileText,
  FolderKanban,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Shield,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/profile', label: 'Profile', icon: User },
  { to: '/admin/skills', label: 'Skills', icon: Layers },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/certifications', label: 'Certifications', icon: Award },
  { to: '/admin/experience', label: 'Experience', icon: Briefcase },
  { to: '/admin/education', label: 'Education', icon: GraduationCap },
  { to: '/admin/resume', label: 'Resume', icon: FileText },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminLayout() {
  const { admin, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.info('Signed out securely.');
    navigate('/admin/login', { replace: true });
  };

  const renderNavLinks = (onSelect) => (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onSelect}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
              isActive
                ? 'border border-indigo-400/30 bg-gradient-to-r from-indigo-500/20 to-violet-500/15 text-white shadow-sm'
                : 'border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
            }`
          }
        >
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-surface-950 text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/[0.08] bg-surface-900/90 backdrop-blur-xl lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-white/[0.08] px-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-400/30 bg-indigo-500/15 text-indigo-300">
            <Shield className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">Portfolio CMS</p>
            <p className="truncate text-[11px] text-slate-400">Private Admin</p>
          </div>
        </div>

        {renderNavLinks()}

        <div className="border-t border-white/[0.08] p-3">
          <div className="mb-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
            <p className="truncate text-xs font-semibold text-slate-200">
              {admin?.name || 'Administrator'}
            </p>
            <p className="truncate text-[11px] text-slate-400">{admin?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-300 transition-colors hover:bg-rose-500/10 hover:text-rose-200"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-surface-950/75 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-white/[0.1] bg-surface-900 shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-5">
              <div className="flex items-center gap-2.5">
                <Shield className="h-5 w-5 text-indigo-300" aria-hidden="true" />
                <span className="text-sm font-bold text-white">Portfolio CMS</span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.08] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(() => setSidebarOpen(false))}
            <div className="border-t border-white/[0.08] p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-300 hover:bg-rose-500/10"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-white/[0.08] bg-surface-950/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.04] text-slate-200 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="text-sm font-medium text-slate-300">
              Welcome back, <span className="font-semibold text-white">{admin?.name || 'Admin'}</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/admin/preview"
              className="btn-secondary !px-3.5 !py-2 !text-xs"
            >
              <Eye className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              <span className="hidden sm:inline">Preview Drafts</span>
            </Link>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary !px-3.5 !py-2 !text-xs"
            >
              <ExternalLink className="h-3.5 w-3.5 text-indigo-300" aria-hidden="true" />
              <span className="hidden sm:inline">Live Site</span>
            </a>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
