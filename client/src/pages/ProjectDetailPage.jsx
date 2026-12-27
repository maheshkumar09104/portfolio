import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
} from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { FullPageLoader } from '../components/LoadingState';
import { publicPortfolioService } from '../services/portfolioService';
import { extractErrorMessage } from '../services/api';
import { formatDateRange, isSafeHttpUrl } from '../utils/formatters';

export function ProjectDetailPage() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [profile, setProfile] = useState(null);
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [proj, prof, res] = await Promise.all([
          publicPortfolioService.getProjectBySlug(slug),
          publicPortfolioService.getProfile().catch(() => null),
          publicPortfolioService.getResume().catch(() => null),
        ]);
        if (!active) return;
        setProject(proj);
        setProfile(prof);
        setResume(res);
        setActiveIndex(0);
        if (proj?.title) {
          document.title = `${proj.title} — Project Details`;
        }
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Project not found.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) return <FullPageLoader label="Loading project..." />;

  if (error || !project) {
    return (
      <PublicLayout profile={profile} resume={resume}>
        <section className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 py-28 text-center">
          <h1 className="text-3xl font-bold text-white">Project Not Found</h1>
          <p className="mt-2 text-sm text-slate-400">
            {error || 'This project may have been removed or is not publicly available.'}
          </p>
          <Link to="/" className="btn-primary mt-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Portfolio
          </Link>
        </section>
      </PublicLayout>
    );
  }

  const screenshots = project.screenshots || [];
  const currentShot = screenshots[activeIndex];
  const dateRange = formatDateRange(project.startDate, project.endDate);
  const hasGithub = isSafeHttpUrl(project.githubUrl);
  const hasLive = isSafeHttpUrl(project.liveUrl);

  return (
    <PublicLayout profile={profile} resume={resume}>
      <article className="mx-auto max-w-5xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
        <Link
          to="/#projects"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-indigo-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>

        <div className="mb-6 flex flex-wrap items-center gap-2.5">
          <span
            className={`badge ${
              project.status === 'Deployed'
                ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                : 'border-sky-400/35 bg-sky-500/15 text-sky-200'
            }`}
          >
            {project.status}
          </span>
          {project.category && (
            <span className="badge border-white/[0.1] bg-white/[0.04] text-slate-300">
              {project.category}
            </span>
          )}
          {dateRange && (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Calendar className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
              {dateRange}
            </span>
          )}
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          {project.title}
        </h1>
        {project.summary && (
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-300">{project.summary}</p>
        )}

        {(hasLive || hasGithub) && (
          <div className="mt-6 flex flex-wrap gap-3">
            {hasLive && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Live Deployment
              </a>
            )}
            {hasGithub && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                View Source
              </a>
            )}
          </div>
        )}

        {screenshots.length > 0 && (
          <div className="glass-card mt-10 overflow-hidden">
            <div className="relative aspect-[16/9] w-full bg-surface-950">
              <img
                src={currentShot.url}
                alt={currentShot.caption || `${project.title} screenshot ${activeIndex + 1}`}
                className="h-full w-full object-contain"
              />
              {screenshots.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((prev) => (prev - 1 + screenshots.length) % screenshots.length)
                    }
                    aria-label="Previous screenshot"
                    className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-surface-950/85 text-white backdrop-blur-sm hover:bg-surface-800"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev + 1) % screenshots.length)}
                    aria-label="Next screenshot"
                    className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-surface-950/85 text-white backdrop-blur-sm hover:bg-surface-800"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
            <div className="flex items-center justify-between border-t border-white/[0.06] px-5 py-3 text-xs text-slate-400">
              <span>{currentShot.caption || project.title}</span>
              {screenshots.length > 1 && (
                <span className="font-mono">
                  {activeIndex + 1} / {screenshots.length}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <section className="glass-card p-6 sm:p-8">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-indigo-300">
                Project Overview
              </h2>
              <p className="whitespace-pre-line text-sm leading-8 text-slate-300">
                {project.description}
              </p>
            </section>

            {project.contributions?.length > 0 && (
              <section className="glass-card p-6 sm:p-8">
                <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-indigo-300">
                  Key Contributions
                </h2>
                <ul className="space-y-3">
                  {project.contributions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-slate-300">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {project.responsibilities?.length > 0 && (
              <section className="glass-card p-6 sm:p-8">
                <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-indigo-300">
                  Responsibilities
                </h2>
                <ul className="space-y-2.5">
                  {project.responsibilities.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-slate-300">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside className="space-y-6 lg:col-span-4">
            {project.technologies?.length > 0 && (
              <div className="glass-card p-6">
                <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-indigo-300">
                  Tech Stack
                </h2>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 font-mono text-xs text-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </article>
    </PublicLayout>
  );
}
