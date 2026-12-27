import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Code2, ExternalLink, FolderKanban, Github, Star } from 'lucide-react';
import { isSafeHttpUrl } from '../utils/formatters';

export function ProjectCard({ project, onOpenDetails, index = 0 }) {
  const coverImage = project.screenshots?.[0]?.url;
  const hasGithub = isSafeHttpUrl(project.githubUrl);
  const hasLive = isSafeHttpUrl(project.liveUrl);

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.25) }}
      className="glass-card-hover group flex h-full flex-col overflow-hidden"
    >
      {/* Thumbnail */}
      <button
        type="button"
        onClick={() => onOpenDetails(project)}
        className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/[0.06] bg-surface-900 text-left"
        aria-label={`View details for ${project.title}`}
      >
        {coverImage ? (
          <img
            src={coverImage}
            alt={project.screenshots?.[0]?.caption || `${project.title} screenshot`}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-indigo-500/10 via-surface-900 to-violet-500/10 text-slate-500">
            <FolderKanban className="h-8 w-8 text-indigo-300/60" aria-hidden="true" />
            <span className="font-mono text-xs uppercase tracking-wider text-slate-400">
              {project.category || 'Project'}
            </span>
          </div>
        )}

        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-surface-950/75 via-transparent to-transparent"
          aria-hidden="true"
        />

        <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span
              className={`badge backdrop-blur-md ${
                project.status === 'Deployed'
                  ? 'border-emerald-400/35 bg-emerald-500/20 text-emerald-200'
                  : 'border-sky-400/35 bg-sky-500/20 text-sky-200'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  project.status === 'Deployed' ? 'bg-emerald-400' : 'bg-sky-400'
                }`}
                aria-hidden="true"
              />
              {project.status}
            </span>
            {project.isPublished === false && (
              <span className="badge border-amber-400/35 bg-amber-500/20 text-amber-200 backdrop-blur-md">
                Draft
              </span>
            )}
          </div>

          {project.featured && (
            <span
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-indigo-400/35 bg-indigo-500/25 text-indigo-200 backdrop-blur-md"
              title="Featured project"
            >
              <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            </span>
          )}
        </div>
      </button>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => onOpenDetails(project)}
            className="text-left text-lg font-bold tracking-tight text-white transition-colors hover:text-indigo-200"
          >
            {project.title}
          </button>
          <button
            type="button"
            onClick={() => onOpenDetails(project)}
            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] text-slate-400 transition-colors hover:border-indigo-400/40 hover:bg-indigo-500/10 hover:text-indigo-200"
            aria-label={`Open ${project.title} details`}
          >
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-400">
          {project.summary || project.description}
        </p>

        {/* Tech tags */}
        {project.technologies?.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies used">
            {project.technologies.slice(0, 5).map((tech) => (
              <li
                key={tech}
                className="rounded-md border border-white/[0.07] bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] font-medium text-slate-300"
              >
                {tech}
              </li>
            ))}
            {project.technologies.length > 5 && (
              <li className="rounded-md border border-white/[0.06] px-2 py-0.5 font-mono text-[11px] text-slate-400">
                +{project.technologies.length - 5}
              </li>
            )}
          </ul>
        )}

        {/* Footer links */}
        <div className="mt-5 flex-1 flex items-end">
          <div className="flex w-full items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
          <div className="flex items-center gap-2">
            {hasGithub && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
              >
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
                Code
              </a>
            )}
            {hasLive && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/25 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-200 transition-colors hover:border-indigo-300/45 hover:bg-indigo-500/20 hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                Live Demo
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenDetails(project)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 transition-colors hover:text-indigo-200"
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            Details
          </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
