import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  Maximize2,
  X,
} from 'lucide-react';
import { formatDateRange, isSafeHttpUrl } from '../utils/formatters';

export function ProjectModal({ project, onClose, preview = false }) {
  const dialogRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (project) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [project]);

  if (!project) return null;

  const screenshots = project.screenshots || [];
  const currentShot = screenshots[activeIndex];
  const dateRange = formatDateRange(project.startDate, project.endDate);
  const hasGithub = isSafeHttpUrl(project.githubUrl);
  const hasLive = isSafeHttpUrl(project.liveUrl);

  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={handleBackdropClick}
      aria-labelledby="project-modal-title"
      className="w-full max-w-4xl overflow-visible rounded-3xl"
    >
      <div className="max-h-[88vh] overflow-y-auto rounded-3xl border border-white/[0.12] bg-surface-900 shadow-2xl">
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/[0.08] bg-surface-900/95 px-6 py-4 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-2">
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
            {project.isPublished === false && (
              <span className="badge border-amber-400/35 bg-amber-500/15 text-amber-200">
                Draft Preview
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!preview && project.slug && project.isPublished !== false && (
              <Link
                to={`/projects/${project.slug}`}
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                Full Page
              </Link>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.1] text-slate-300 transition-colors hover:bg-white/[0.1] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {/* Screenshot carousel */}
          {screenshots.length > 0 && (
            <div className="mb-7 overflow-hidden rounded-2xl border border-white/[0.08] bg-surface-950">
              <div className="relative aspect-[16/9] w-full">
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
                      className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-surface-950/80 text-white backdrop-blur-sm transition-colors hover:bg-surface-800"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveIndex((prev) => (prev + 1) % screenshots.length)}
                      aria-label="Next screenshot"
                      className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-surface-950/80 text-white backdrop-blur-sm transition-colors hover:bg-surface-800"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-white/[0.06] px-4 py-2.5 text-xs text-slate-400">
                <p className="truncate">{currentShot.caption || project.title}</p>
                {screenshots.length > 1 && (
                  <span className="shrink-0 font-mono">
                    {activeIndex + 1} / {screenshots.length}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Heading */}
          <h3 id="project-modal-title" className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {project.title}
          </h3>

          {dateRange && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-slate-400">
              <Calendar className="h-4 w-4 text-indigo-400" aria-hidden="true" />
              {dateRange}
            </p>
          )}

          {/* Action Links */}
          {(hasGithub || hasLive) && (
            <div className="mt-5 flex flex-wrap gap-3">
              {hasLive && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary !py-2 !text-sm"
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
                  className="btn-secondary !py-2 !text-sm"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  View Source
                </a>
              )}
            </div>
          )}

          {/* Description */}
          <div className="mt-7 space-y-6">
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-widest text-indigo-300">
                Overview
              </h4>
              <p className="whitespace-pre-line text-sm leading-7 text-slate-300">
                {project.description}
              </p>
            </div>

            {project.contributions?.length > 0 && (
              <div>
                <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-widest text-indigo-300">
                  Key Contributions
                </h4>
                <ul className="space-y-2">
                  {project.contributions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.responsibilities?.length > 0 && (
              <div>
                <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-widest text-indigo-300">
                  Responsibilities
                </h4>
                <ul className="space-y-2">
                  {project.responsibilities.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.technologies?.length > 0 && (
              <div>
                <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-widest text-indigo-300">
                  Technologies
                </h4>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1 font-mono text-xs text-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
