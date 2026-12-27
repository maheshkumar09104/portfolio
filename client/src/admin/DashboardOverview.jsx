import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  Eye,
  FileText,
  FolderKanban,
  GraduationCap,
  Layers,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { adminPortfolioService } from '../services/portfolioService';
import { extractErrorMessage } from '../services/api';
import { LoadingSpinner } from '../components/LoadingState';
import { ProjectStatusBadge, PublishBadge } from './components/StatusBadge';
import { formatDate } from '../utils/formatters';

export function DashboardOverview() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOverview = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminPortfolioService.getOverview();
      setOverview(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard overview.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  if (loading) return <LoadingSpinner label="Loading overview..." />;

  if (error) {
    return (
      <div className="glass-card p-8 text-center">
        <p className="text-sm text-rose-300">{error}</p>
        <button type="button" onClick={fetchOverview} className="btn-secondary mt-4">
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  const counts = overview?.counts || {};
  const stats = [
    {
      label: 'Total Projects',
      value: counts.projects ?? 0,
      sub: `${counts.publishedProjects ?? 0} published`,
      icon: FolderKanban,
      to: '/admin/projects',
      accent: 'from-indigo-500/20 to-sky-500/10 text-indigo-300 border-indigo-400/25',
    },
    {
      label: 'Total Skills',
      value: counts.skills ?? 0,
      sub: `${counts.publishedSkills ?? 0} published`,
      icon: Layers,
      to: '/admin/skills',
      accent: 'from-violet-500/20 to-indigo-500/10 text-violet-300 border-violet-400/25',
    },
    {
      label: 'Certifications',
      value: counts.certifications ?? 0,
      sub: `${counts.publishedCertifications ?? 0} published`,
      icon: Award,
      to: '/admin/certifications',
      accent: 'from-sky-500/20 to-indigo-500/10 text-sky-300 border-sky-400/25',
    },
    {
      label: 'Experience Entries',
      value: counts.experience ?? 0,
      sub: `${counts.education ?? 0} education entries`,
      icon: Briefcase,
      to: '/admin/experience',
      accent: 'from-emerald-500/20 to-sky-500/10 text-emerald-300 border-emerald-400/25',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage all portfolio content dynamically. Published changes appear immediately on your public site.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link to="/admin/preview" className="btn-secondary !py-2 !text-sm">
            <Eye className="h-4 w-4 text-amber-300" />
            Preview Drafts
          </Link>
          <Link to="/admin/projects" className="btn-primary !py-2 !text-sm">
            <Plus className="h-4 w-4" />
            Add Project
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, sub, icon: Icon, to, accent }) => (
          <Link
            key={label}
            to={to}
            className="glass-card-hover group flex flex-col justify-between p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                {label}
              </span>
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl border bg-gradient-to-br ${accent}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-extrabold text-white">{value}</p>
              <p className="mt-1 text-xs text-slate-400">{sub}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Secondary Status Row */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link to="/admin/profile" className="glass-card-hover flex items-center justify-between p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Profile Status</p>
            <p className="mt-1.5 text-sm font-semibold text-white">
              {overview?.hasProfile ? 'Configured' : 'Not configured yet'}
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-500" />
        </Link>

        <Link to="/admin/resume" className="glass-card-hover flex items-center justify-between p-5">
          <div className="flex items-center gap-3">
            <FileText className="h-5 w-5 text-indigo-300" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Active Resume</p>
              <p className="mt-0.5 text-sm font-semibold text-white">
                {overview?.activeResume ? overview.activeResume.title : 'None uploaded'}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-500" />
        </Link>

        <Link to="/admin/education" className="glass-card-hover flex items-center justify-between p-5">
          <div className="flex items-center gap-3">
            <GraduationCap className="h-5 w-5 text-violet-300" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Draft Items</p>
              <p className="mt-0.5 text-sm font-semibold text-white">
                {counts.totalDrafts ?? 0} unpublished
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-500" />
        </Link>
      </div>

      {/* Recent Projects */}
      <div className="glass-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/[0.07] px-6 py-4">
          <h2 className="text-base font-bold text-white">Recent Projects</h2>
          <Link to="/admin/projects" className="text-xs font-semibold text-indigo-300 hover:text-indigo-200">
            Manage all
          </Link>
        </div>

        {overview?.recentProjects?.length > 0 ? (
          <div className="divide-y divide-white/[0.06]">
            {overview.recentProjects.map((project) => (
              <div
                key={project._id}
                className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-white/[0.02]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{project.title}</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Updated {formatDate(project.updatedAt, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <ProjectStatusBadge status={project.status} />
                  <PublishBadge isPublished={project.isPublished} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-6 py-10 text-center text-sm text-slate-400">
            No projects yet. Click &ldquo;Add Project&rdquo; to create your first project entry.
          </div>
        )}
      </div>
    </div>
  );
}
