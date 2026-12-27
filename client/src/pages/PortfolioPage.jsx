import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowDownRight,
  Award,
  Briefcase,
  Calendar,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  FolderKanban,
  Github,
  Globe,
  GraduationCap,
  Layers,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Sparkles,
  User,
} from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { SectionHeading } from '../components/SectionHeading';
import { ProjectCard } from '../components/ProjectCard';
import { ProjectModal } from '../components/ProjectModal';
import { CertificateModal } from '../components/CertificateModal';
import { EmptyState } from '../components/EmptyState';
import { FullPageLoader } from '../components/LoadingState';
import { usePortfolioData } from '../hooks/usePortfolioData';
import {
  formatDate,
  formatDateRange,
  formatEducationYear,
  formatFileSize,
  getInitials,
  isSafeHttpUrl,
  SKILL_CATEGORIES,
} from '../utils/formatters';

export function PortfolioPage({ preview = false }) {
  const { data, loading, error, reload } = usePortfolioData({ preview });
  const [activeSkillCategory, setActiveSkillCategory] = useState('All');
  const [projectStatusFilter, setProjectStatusFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedCert, setSelectedCert] = useState(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const { profile, skills, projects, certifications, experience, education, resume } = data;

  const skillCategories = useMemo(() => {
    const present = new Set(skills.map((s) => s.category));
    const ordered = SKILL_CATEGORIES.filter((cat) => present.has(cat));
    return ['All', ...ordered];
  }, [skills]);

  const filteredSkills = useMemo(() => {
    if (activeSkillCategory === 'All') return skills;
    return skills.filter((s) => s.category === activeSkillCategory);
  }, [skills, activeSkillCategory]);

  const groupedSkills = useMemo(() => {
    const groups = {};
    filteredSkills.forEach((skill) => {
      const cat = skill.category || 'Other';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(skill);
    });
    return Object.entries(groups);
  }, [filteredSkills]);

  const filteredProjects = useMemo(() => {
    if (projectStatusFilter === 'All') return projects;
    return projects.filter((p) => p.status === projectStatusFilter);
  }, [projects, projectStatusFilter]);

  const handleCopyEmail = async () => {
    if (!profile?.email) return;
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Clipboard API may be restricted in some environments
    }
  };

  if (loading) {
    return <FullPageLoader label="Loading portfolio..." />;
  }

  if (error) {
    return (
      <PublicLayout profile={null} resume={null} preview={preview}>
        <section className="mx-auto flex min-h-[75vh] max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10 text-rose-300">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-white">Unable to Load Portfolio</h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">{error}</p>
          <button type="button" onClick={reload} className="btn-primary mt-6">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try Again
          </button>
        </section>
      </PublicLayout>
    );
  }

  const resumeUrl = isSafeHttpUrl(resume?.file?.url) ? resume.file.url : null;
  const hasGithub = isSafeHttpUrl(profile?.githubUrl);
  const hasLinkedin = isSafeHttpUrl(profile?.linkedinUrl);
  const hasWebsite = isSafeHttpUrl(profile?.websiteUrl);
  const hasAvatar = isSafeHttpUrl(profile?.avatar?.url);

  return (
    <PublicLayout profile={profile} resume={resume} preview={preview}>
      {/* 1. HOME / HERO */}
      <section
        id="home"
        className="mx-auto flex min-h-[90vh] max-w-6xl items-center px-4 pb-16 pt-28 sm:px-6 lg:px-8"
      >
        <div className="grid w-full items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="lg:col-span-7"
          >
            {profile?.availability && (
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-200">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                {profile.availability}
              </div>
            )}

            {profile?.fullName ? (
              <>
                <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                  <span className="block">{profile.fullName}</span>
                  {profile.headline && (
                    <span className="mt-2 block text-2xl font-bold leading-snug gradient-text sm:text-3xl lg:text-[2.1rem]">
                      {profile.headline}
                    </span>
                  )}
                </h1>
                {profile.shortBio && (
                  <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                    {profile.shortBio}
                  </p>
                )}
              </>
            ) : (
              <>
                <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                  Portfolio <span className="gradient-text">Not Configured Yet</span>
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-400">
                  No published profile data was found yet. Sign in to the private admin dashboard to
                  add your profile, skills, projects, certifications, and resume.
                </p>
              </>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#projects" className="btn-primary">
                View Projects
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>
              {resumeUrl && (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download Resume
                </a>
              )}
            </div>

            {(hasGithub || hasLinkedin || profile?.email || profile?.location) && (
              <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-slate-400">
                {hasGithub && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.03] px-3.5 py-2 text-slate-200 transition-colors hover:border-indigo-400/35 hover:bg-indigo-500/10"
                  >
                    <Github className="h-4 w-4" aria-hidden="true" />
                    GitHub
                  </a>
                )}
                {hasLinkedin && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.03] px-3.5 py-2 text-slate-200 transition-colors hover:border-indigo-400/35 hover:bg-indigo-500/10"
                  >
                    <Linkedin className="h-4 w-4" aria-hidden="true" />
                    LinkedIn
                  </a>
                )}
                {profile?.location && (
                  <span className="inline-flex items-center gap-1.5 px-2 text-slate-400">
                    <MapPin className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                    {profile.location}
                  </span>
                )}
              </div>
            )}
          </motion.div>

          {/* Profile Portrait */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1, ease: 'easeOut' }}
            className="flex justify-center lg:col-span-5 lg:justify-end"
          >
            <div className="relative">
              <div
                className="absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-indigo-500/20 via-violet-500/15 to-sky-400/20 blur-2xl"
                aria-hidden="true"
              />
              <div className="relative h-64 w-64 overflow-hidden rounded-[2rem] border border-white/[0.12] bg-surface-900 p-2 shadow-glass sm:h-80 sm:w-80">
                {hasAvatar ? (
                  <img
                    src={profile.avatar.url}
                    alt={profile.fullName || 'Profile portrait'}
                    className="h-full w-full rounded-[1.5rem] object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center rounded-[1.5rem] bg-gradient-to-br from-indigo-500/15 via-surface-900 to-violet-500/15">
                    {profile?.fullName ? (
                      <span className="font-display text-6xl font-bold gradient-text">
                        {getInitials(profile.fullName)}
                      </span>
                    ) : (
                      <User className="h-16 w-16 text-indigo-300/60" aria-hidden="true" />
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. ABOUT */}
      <section id="about" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="About"
          title="Background & Focus"
          description="A concise overview of my engineering journey, strengths, and career interests."
        />

        {profile?.aboutBio || profile?.careerInterests?.length > 0 || profile?.highlights?.length > 0 ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className="glass-card p-6 sm:p-8 lg:col-span-8"
            >
              {profile.aboutBio && (
                <p className="whitespace-pre-line text-base leading-8 text-slate-300">
                  {profile.aboutBio}
                </p>
              )}

              {profile.careerInterests?.length > 0 && (
                <div className="mt-7 border-t border-white/[0.07] pt-6">
                  <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-300">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Career Interests
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {profile.careerInterests.map((interest) => (
                      <span
                        key={interest}
                        className="rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-medium text-indigo-200"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="flex flex-col gap-4 lg:col-span-4"
            >
              {profile.highlights?.length > 0 && (
                <div className="glass-card grid grid-cols-2 gap-4 p-6">
                  {profile.highlights.map((item, idx) => (
                    <div key={idx} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
                      <p className="text-xl font-bold gradient-text">{item.value}</p>
                      <p className="mt-1 text-xs text-slate-400">{item.label}</p>
                    </div>
                  ))}
                </div>
              )}

              {education[0] && (
                <div className="glass-card p-6">
                  <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-300">
                    <GraduationCap className="h-4 w-4" aria-hidden="true" />
                    Education
                  </p>
                  <p className="font-semibold text-white">{education[0].degree}</p>
                  {education[0].fieldOfStudy && (
                    <p className="text-sm text-slate-300">{education[0].fieldOfStudy}</p>
                  )}
                  <p className="mt-1 text-xs text-slate-400">{education[0].institution}</p>
                </div>
              )}
            </motion.div>
          </div>
        ) : (
          <EmptyState
            icon={User}
            title="About section coming soon"
            description="Professional summary, highlights, and career interests will appear here once published."
          />
        )}
      </section>

      {/* 3. TECHNICAL SKILLS */}
      <section id="skills" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Capabilities"
          title="Technical Skills"
          description="Languages, frameworks, cloud platforms, and tools I build with."
        />

        {skills.length > 0 ? (
          <>
            <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter skills by category">
              {skillCategories.map((category) => {
                const active = activeSkillCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveSkillCategory(category)}
                    className={`rounded-xl border px-4 py-2 text-xs font-semibold transition-all ${
                      active
                        ? 'border-indigo-400/50 bg-indigo-500/20 text-white shadow-sm'
                        : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-100'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {groupedSkills.map(([category, items]) => (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35 }}
                  className="glass-card p-6"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-base font-bold text-white">
                      <Layers className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                      {category}
                    </h3>
                    <span className="font-mono text-xs text-slate-500">{items.length}</span>
                  </div>

                  <div className="space-y-3">
                    {items.map((skill) => {
                      const hasProficiency =
                        typeof skill.proficiency === 'number' && !Number.isNaN(skill.proficiency);
                      return (
                        <div
                          key={skill._id}
                          className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-slate-100">{skill.name}</span>
                            <div className="flex items-center gap-2">
                              {skill.learningStatus === 'In Progress' && (
                                <span className="badge border-amber-400/25 bg-amber-500/10 text-[10px] text-amber-200">
                                  Learning
                                </span>
                              )}
                              {skill.learningStatus === 'Not Started' && (
                                <span className="badge border-slate-500/30 bg-slate-500/10 text-[10px] text-slate-300">
                                  Planned
                                </span>
                              )}
                              {hasProficiency && (
                                <span className="font-mono text-xs text-indigo-300">
                                  {skill.proficiency}%
                                </span>
                              )}
                              {skill.isPublished === false && (
                                <span className="badge border-amber-400/30 bg-amber-500/15 text-[10px] text-amber-200">
                                  Draft
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Display proficiency bar ONLY if explicitly provided */}
                          {hasProficiency && (
                            <div
                              className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]"
                              role="progressbar"
                              aria-valuenow={skill.proficiency}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-label={`${skill.name} proficiency`}
                            >
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-400"
                                style={{ width: `${Math.min(100, Math.max(0, skill.proficiency))}%` }}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        ) : (
          <EmptyState
            icon={Layers}
            title="No skills published yet"
            description="Categorized technical skills will appear here once added in the admin dashboard."
          />
        )}
      </section>

      {/* 4. PROJECTS */}
      <section id="projects" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Selected Work"
            title="Projects"
            description="Production builds, full-stack systems, and engineering experiments with live demos and source code."
          />
          {projects.length > 0 && (
            <div className="mb-10 flex shrink-0 items-center gap-2 sm:mb-10">
              {['All', 'Deployed', 'Completed'].map((status) => {
                const active = projectStatusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setProjectStatusFilter(status)}
                    className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-indigo-400/50 bg-indigo-500/20 text-white'
                        : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-white'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {filteredProjects.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={project._id}
                project={project}
                index={index}
                onOpenDetails={setSelectedProject}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={FolderKanban}
            title={projects.length > 0 ? `No ${projectStatusFilter.toLowerCase()} projects` : 'No projects published yet'}
            description={
              projects.length > 0
                ? 'Try switching the status filter to see all published projects.'
                : 'Projects added and published in the admin dashboard will automatically appear here.'
            }
          />
        )}
      </section>

      {/* 5. CERTIFICATIONS */}
      <section id="certifications" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Credentials"
          title="Certifications"
          description="Verified technical certifications and continuous learning milestones."
        />

        {certifications.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {certifications.map((cert, index) => (
              <motion.article
                key={cert._id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.2) }}
                className="glass-card-hover flex flex-col overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setSelectedCert(cert)}
                  className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/[0.06] bg-surface-900"
                  aria-label={`Inspect ${cert.title}`}
                >
                  {cert.image?.url ? (
                    <img
                      src={cert.image.url}
                      alt={`${cert.title} certificate`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-500/10 to-violet-500/10">
                      <Award className="h-10 w-10 text-indigo-300/60" aria-hidden="true" />
                    </div>
                  )}
                  {cert.isPublished === false && (
                    <span className="badge absolute left-3 top-3 border-amber-400/35 bg-amber-500/20 text-amber-200 backdrop-blur-md">
                      Draft
                    </span>
                  )}
                </button>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-base font-bold text-white">{cert.title}</h3>
                  <p className="mt-1 text-sm font-medium text-indigo-300">{cert.issuer}</p>
                  {cert.issueDate && (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-400">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatDate(cert.issueDate)}
                    </p>
                  )}

                  <div className="mt-auto flex items-center justify-between pt-4">
                    <button
                      type="button"
                      onClick={() => setSelectedCert(cert)}
                      className="text-xs font-semibold text-indigo-300 transition-colors hover:text-indigo-200"
                    >
                      View Certificate
                    </button>
                    {isSafeHttpUrl(cert.credentialUrl) && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 transition-colors hover:text-white"
                      >
                        Verify
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Award}
            title="No certifications published yet"
            description="Completed certifications and credential links will be displayed here."
          />
        )}
      </section>

      {/* 6. EXPERIENCE */}
      <section id="experience" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Career"
          title="Experience"
          description="Internships, engineering roles, and impactful contributions."
        />

        {experience.length > 0 ? (
          <div className="relative space-y-6 before:absolute before:bottom-2 before:left-[19px] before:top-2 before:w-px before:bg-gradient-to-b before:from-indigo-400/50 before:via-violet-400/25 before:to-transparent md:before:left-6">
            {experience.map((item, index) => {
              const range = formatDateRange(item.startDate, item.endDate, item.isCurrent);
              return (
                <motion.article
                  key={item._id}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.2) }}
                  className="relative pl-12 md:pl-16"
                >
                  <span
                    className="absolute left-2.5 top-6 flex h-5 w-5 items-center justify-center rounded-full border border-indigo-400/50 bg-surface-950 md:left-3.5"
                    aria-hidden="true"
                  >
                    <span className="h-2 w-2 rounded-full bg-indigo-400" />
                  </span>

                  <div className="glass-card p-6 sm:p-7">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-white">{item.role}</h3>
                          {item.employmentType && (
                            <span className="badge border-indigo-400/25 bg-indigo-500/10 text-indigo-200">
                              {item.employmentType}
                            </span>
                          )}
                          {item.isPublished === false && (
                            <span className="badge border-amber-400/35 bg-amber-500/15 text-amber-200">
                              Draft
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm font-medium text-slate-300">
                          {isSafeHttpUrl(item.companyUrl) ? (
                            <a
                              href={item.companyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 transition-colors hover:text-indigo-300"
                            >
                              {item.company}
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          ) : (
                            item.company
                          )}
                          {item.location ? ` · ${item.location}` : ''}
                        </p>
                      </div>

                      {range && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1 font-mono text-xs text-slate-300">
                          <Calendar className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
                          {range}
                        </span>
                      )}
                    </div>

                    {item.description && (
                      <p className="mt-4 text-sm leading-relaxed text-slate-300">
                        {item.description}
                      </p>
                    )}

                    {item.highlights?.length > 0 && (
                      <ul className="mt-4 space-y-2">
                        {item.highlights.map((bullet, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-300">
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400"
                              aria-hidden="true"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {item.technologies?.length > 0 && (
                      <div className="mt-5 flex flex-wrap gap-1.5">
                        {item.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-white/[0.07] bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-slate-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={Briefcase}
            title="No experience entries yet"
            description="Internships and professional roles will appear here once published."
          />
        )}
      </section>

      {/* 7. EDUCATION */}
      <section id="education" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Academics"
          title="Education"
          description="Academic foundation, degrees, and notable achievements."
        />

        {education.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {education.map((edu, index) => {
              const range = formatEducationYear(edu);
              return (
                <motion.article
                  key={edu._id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.2) }}
                  className="glass-card p-6 sm:p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-500/10 text-indigo-300">
                      <GraduationCap className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {range && (
                        <span className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-xs text-slate-300">
                          {range}
                        </span>
                      )}
                      {edu.isPublished === false && (
                        <span className="badge border-amber-400/35 bg-amber-500/15 text-amber-200">
                          Draft
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-white">{edu.degree}</h3>
                  {edu.fieldOfStudy && (
                    <p className="text-sm font-medium text-indigo-300">{edu.fieldOfStudy}</p>
                  )}
                  <p className="mt-1 text-sm text-slate-300">
                    {edu.institution}
                    {edu.location ? ` · ${edu.location}` : ''}
                  </p>

                  {edu.grade && (
                    <p className="mt-3 inline-flex rounded-md border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-200">
                      {edu.grade}
                    </p>
                  )}

                  {edu.description && (
                    <p className="mt-4 text-sm leading-relaxed text-slate-400">{edu.description}</p>
                  )}

                  {edu.achievements?.length > 0 && (
                    <ul className="mt-4 space-y-1.5 border-t border-white/[0.06] pt-4">
                      {edu.achievements.map((ach, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                          <span
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400"
                            aria-hidden="true"
                          />
                          {ach}
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={GraduationCap}
            title="No education details yet"
            description="College, degree, and academic achievements will appear here once published."
          />
        )}
      </section>

      {/* 8. RESUME */}
      {resumeUrl && (
        <section id="resume" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="glass-card relative overflow-hidden p-8 sm:p-10">
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/30 bg-indigo-500/15 text-indigo-200">
                  <FileText className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white sm:text-2xl">
                    {resume.title || 'Latest Resume'}
                  </h2>
                  <p className="mt-1 text-sm text-slate-300">
                    {[
                      resume.version && `Version ${resume.version}`,
                      resume.file?.format && resume.file.format.toUpperCase(),
                      resume.file?.bytes && formatFileSize(resume.file.bytes),
                      resume.updatedAt && `Updated ${formatDate(resume.updatedAt)}`,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  {resume.notes && (
                    <p className="mt-2 max-w-xl text-xs text-slate-400">{resume.notes}</p>
                  )}
                </div>
              </div>

              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary shrink-0"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Resume
              </a>
            </div>
          </div>
        </section>
      )}

      {/* 9. CONTACT */}
      <section id="contact" className="mx-auto max-w-6xl px-4 pb-24 pt-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Get in Touch"
          title="Contact"
          description="Open to engineering roles, internships, and meaningful collaborations."
          align="center"
        />

        <div className="mx-auto max-w-3xl">
          {profile?.email || hasGithub || hasLinkedin || hasWebsite || profile?.phone ? (
            <div className="glass-card p-6 sm:p-10">
              <div className="grid gap-4 sm:grid-cols-2">
                {profile?.email && (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 sm:col-span-2">
                    <a
                      href={`mailto:${profile.email}`}
                      className="flex min-w-0 items-center gap-3 text-slate-100 transition-colors hover:text-indigo-200"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-500/10 text-indigo-300">
                        <Mail className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs text-slate-400">Email</span>
                        <span className="block truncate text-sm font-medium">{profile.email}</span>
                      </span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="btn-secondary !px-3 !py-2 !text-xs shrink-0"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                )}

                {hasLinkedin && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 text-slate-100 transition-colors hover:border-indigo-400/35 hover:bg-indigo-500/10"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-500/10 text-indigo-300">
                      <Linkedin className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs text-slate-400">LinkedIn</span>
                      <span className="block truncate text-sm font-medium">Connect on LinkedIn</span>
                    </span>
                    <ExternalLink className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                  </a>
                )}

                {hasGithub && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 text-slate-100 transition-colors hover:border-indigo-400/35 hover:bg-indigo-500/10"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-500/10 text-indigo-300">
                      <Github className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs text-slate-400">GitHub</span>
                      <span className="block truncate text-sm font-medium">Explore Repositories</span>
                    </span>
                    <ExternalLink className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                  </a>
                )}

                {profile?.phone && (
                  <a
                    href={`tel:${profile.phone}`}
                    className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 text-slate-100 transition-colors hover:border-indigo-400/35 hover:bg-indigo-500/10"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-500/10 text-indigo-300">
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs text-slate-400">Phone</span>
                      <span className="block truncate text-sm font-medium">{profile.phone}</span>
                    </span>
                  </a>
                )}

                {hasWebsite && (
                  <a
                    href={profile.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 text-slate-100 transition-colors hover:border-indigo-400/35 hover:bg-indigo-500/10"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-500/10 text-indigo-300">
                      <Globe className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs text-slate-400">Website</span>
                      <span className="block truncate text-sm font-medium">Visit Website</span>
                    </span>
                    <ExternalLink className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={Mail}
              title="Contact details coming soon"
              description="Email, LinkedIn, and GitHub links will appear here once configured."
            />
          )}
        </div>
      </section>

      {/* Modals */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        preview={preview}
      />
      <CertificateModal
        certification={selectedCert}
        onClose={() => setSelectedCert(null)}
      />
    </PublicLayout>
  );
}
