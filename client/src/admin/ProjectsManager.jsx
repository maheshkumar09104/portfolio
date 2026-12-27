import React, { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  FolderKanban,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { adminPortfolioService } from '../services/portfolioService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../hooks/useToast';
import { LoadingSpinner } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { ProjectModal } from '../components/ProjectModal';
import { ConfirmModal } from './components/ConfirmModal';
import { FormField } from './components/FormField';
import { ImageUploader } from './components/ImageUploader';
import { ProjectStatusBadge, PublishBadge } from './components/StatusBadge';
import {
  PROJECT_STATUSES,
  splitCommaList,
  splitLines,
  toDateInputValue,
} from '../utils/formatters';

const EMPTY_PROJECT = {
  title: '',
  summary: '',
  description: '',
  category: '',
  technologiesText: '',
  contributionsText: '',
  responsibilitiesText: '',
  status: 'Completed',
  featured: false,
  githubUrl: '',
  liveUrl: '',
  screenshots: [],
  startDate: '',
  endDate: '',
  order: 0,
  isPublished: true,
};

export function ProjectsManager() {
  const { toast } = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);
  const [previewProject, setPreviewProject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');

  const loadProjects = async () => {
    setLoading(true);
    try {
      const list = await adminPortfolioService.getProjects();
      setProjects(list);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load projects.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_PROJECT);
    setFormOpen(true);
  };

  const openEdit = (project) => {
    setEditingId(project._id);
    setForm({
      title: project.title || '',
      summary: project.summary || '',
      description: project.description || '',
      category: project.category || '',
      technologiesText: (project.technologies || []).join(', '),
      contributionsText: (project.contributions || []).join('\n'),
      responsibilitiesText: (project.responsibilities || []).join('\n'),
      status: project.status || 'Completed',
      featured: Boolean(project.featured),
      githubUrl: project.githubUrl || '',
      liveUrl: project.liveUrl || '',
      screenshots: Array.isArray(project.screenshots) ? project.screenshots : [],
      startDate: toDateInputValue(project.startDate),
      endDate: toDateInputValue(project.endDate),
      order: project.order ?? 0,
      isPublished: project.isPublished !== false,
    });
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_PROJECT);
  };

  const handleAddScreenshot = (media) => {
    if (!media?.url) return;
    setForm((prev) => ({
      ...prev,
      screenshots: [...prev.screenshots, { url: media.url, publicId: media.publicId || '', caption: '' }],
    }));
  };

  const updateScreenshotCaption = (index, caption) => {
    setForm((prev) => ({
      ...prev,
      screenshots: prev.screenshots.map((shot, idx) =>
        idx === index ? { ...shot, caption } : shot
      ),
    }));
  };

  const removeScreenshot = (index) => {
    setForm((prev) => ({
      ...prev,
      screenshots: prev.screenshots.filter((_, idx) => idx !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      toast.error('Project title and description are required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        summary: form.summary.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        technologies: splitCommaList(form.technologiesText),
        contributions: splitLines(form.contributionsText),
        responsibilities: splitLines(form.responsibilitiesText),
        status: form.status,
        featured: form.featured,
        githubUrl: form.githubUrl.trim(),
        liveUrl: form.liveUrl.trim(),
        screenshots: form.screenshots,
        startDate: form.startDate || null,
        endDate: form.endDate || null,
        order: Number(form.order) || 0,
        isPublished: form.isPublished,
      };

      if (editingId) {
        const updated = await adminPortfolioService.updateProject(editingId, payload);
        setProjects((prev) => prev.map((p) => (p._id === editingId ? updated : p)));
        toast.success('Project updated.');
      } else {
        const created = await adminPortfolioService.createProject(payload);
        setProjects((prev) => [created, ...prev]);
        toast.success('Project created.');
      }
      closeForm();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save project.'));
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (project) => {
    try {
      const updated = await adminPortfolioService.updateProject(project._id, {
        isPublished: !project.isPublished,
      });
      setProjects((prev) => prev.map((p) => (p._id === project._id ? updated : p)));
      toast.success(updated.isPublished ? 'Project published.' : 'Project saved as draft.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to toggle publish state.'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminPortfolioService.deleteProject(deleteTarget._id);
      setProjects((prev) => prev.filter((p) => p._id !== deleteTarget._id));
      toast.success('Project deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete project.'));
    } finally {
      setDeleting(false);
    }
  };

  const visibleProjects = projects.filter((p) => {
    if (statusFilter === 'All') return true;
    if (statusFilter === 'Drafts') return !p.isPublished;
    if (statusFilter === 'Published') return p.isPublished;
    return p.status === statusFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Project Management</h1>
          <p className="mt-1 text-sm text-slate-400">
            Create, edit, upload multiple screenshots, preview drafts, and publish projects.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Project
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {['All', 'Published', 'Drafts', 'Deployed', 'Completed'].map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setStatusFilter(filter)}
            className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              statusFilter === filter
                ? 'border-indigo-400/50 bg-indigo-500/20 text-white'
                : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-white'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Form */}
      {formOpen && (
        <form onSubmit={handleSubmit} className="glass-card space-y-6 p-6">
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
            <h2 className="text-base font-bold text-white">
              {editingId ? 'Edit Project' : 'New Project'}
            </h2>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.08] hover:text-white"
              aria-label="Close form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FormField label="Project Title" htmlFor="projectTitle" required>
              <input
                id="projectTitle"
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g., Cloud Metrics Dashboard"
                className="input-field"
              />
            </FormField>

            <FormField label="Category" htmlFor="projectCategory">
              <input
                id="projectCategory"
                type="text"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                placeholder="e.g., Full-Stack Web App"
                className="input-field"
              />
            </FormField>

            <FormField label="Status" htmlFor="projectStatus">
              <select
                id="projectStatus"
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                className="input-field"
              >
                {PROJECT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField
            label="Short Summary"
            htmlFor="projectSummary"
            hint="Displayed on the project card (1–2 sentences)"
          >
            <input
              id="projectSummary"
              type="text"
              value={form.summary}
              onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
              placeholder="Concise summary of the problem solved and tech used"
              className="input-field"
            />
          </FormField>

          <FormField label="Full Description" htmlFor="projectDescription" required>
            <textarea
              id="projectDescription"
              rows={5}
              required
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Describe the architecture, core features, challenges solved, and outcomes..."
              className="input-field"
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Contributions"
              htmlFor="projectContributions"
              hint="One bullet per line"
            >
              <textarea
                id="projectContributions"
                rows={4}
                value={form.contributionsText}
                onChange={(e) => setForm((p) => ({ ...p, contributionsText: e.target.value }))}
                placeholder="Designed REST API with JWT authentication&#10;Optimized MongoDB indexing for faster queries"
                className="input-field"
              />
            </FormField>

            <FormField
              label="Responsibilities"
              htmlFor="projectResponsibilities"
              hint="One bullet per line"
            >
              <textarea
                id="projectResponsibilities"
                rows={4}
                value={form.responsibilitiesText}
                onChange={(e) => setForm((p) => ({ ...p, responsibilitiesText: e.target.value }))}
                placeholder="End-to-end architecture & deployment&#10;Frontend state management & accessibility"
                className="input-field"
              />
            </FormField>
          </div>

          <FormField
            label="Technologies"
            htmlFor="projectTech"
            hint="Comma-separated (e.g., React, Node.js, MongoDB, Tailwind CSS, Docker)"
          >
            <input
              id="projectTech"
              type="text"
              value={form.technologiesText}
              onChange={(e) => setForm((p) => ({ ...p, technologiesText: e.target.value }))}
              placeholder="React, Express, MongoDB, Tailwind CSS"
              className="input-field"
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <FormField label="GitHub URL" htmlFor="projectGithub">
              <input
                id="projectGithub"
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm((p) => ({ ...p, githubUrl: e.target.value }))}
                placeholder="https://github.com/..."
                className="input-field"
              />
            </FormField>

            <FormField label="Live Deployment URL" htmlFor="projectLive">
              <input
                id="projectLive"
                type="url"
                value={form.liveUrl}
                onChange={(e) => setForm((p) => ({ ...p, liveUrl: e.target.value }))}
                placeholder="https://..."
                className="input-field"
              />
            </FormField>

            <FormField label="Start Date" htmlFor="projectStart">
              <input
                id="projectStart"
                type="date"
                value={form.startDate}
                onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
                className="input-field"
              />
            </FormField>

            <FormField label="End Date" htmlFor="projectEnd">
              <input
                id="projectEnd"
                type="date"
                value={form.endDate}
                onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                className="input-field"
              />
            </FormField>
          </div>

          {/* Multiple Screenshots */}
          <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
            <h3 className="text-sm font-bold text-white">
              Screenshots ({form.screenshots.length})
            </h3>

            {form.screenshots.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {form.screenshots.map((shot, idx) => (
                  <div
                    key={`${shot.url}-${idx}`}
                    className="overflow-hidden rounded-xl border border-white/[0.08] bg-surface-950"
                  >
                    <div className="relative aspect-[16/10]">
                      <img
                        src={shot.url}
                        alt={shot.caption || `Screenshot ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeScreenshot(idx)}
                        aria-label="Remove screenshot"
                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/25 text-rose-100 backdrop-blur-sm hover:bg-rose-500/45"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      {idx === 0 && (
                        <span className="badge absolute left-2 top-2 border-indigo-400/35 bg-indigo-500/25 text-[10px] text-indigo-100 backdrop-blur-sm">
                          Cover
                        </span>
                      )}
                    </div>
                    <div className="p-2.5">
                      <input
                        type="text"
                        value={shot.caption || ''}
                        onChange={(e) => updateScreenshotCaption(idx, e.target.value)}
                        placeholder="Optional caption"
                        className="input-field !py-1.5 !text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <ImageUploader
              label="Add Screenshot"
              value={{ url: '', publicId: '' }}
              onChange={handleAddScreenshot}
              folder="projects"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField label="Display Order" htmlFor="projectOrder">
              <input
                id="projectOrder"
                type="number"
                value={form.order}
                onChange={(e) => setForm((p) => ({ ...p, order: e.target.value }))}
                className="input-field"
              />
            </FormField>

            <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3">
              <div>
                <p className="text-sm font-medium text-white">Featured</p>
                <p className="text-[11px] text-slate-400">Highlight with star badge</p>
              </div>
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                className="h-5 w-5 accent-indigo-500"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3">
              <div>
                <p className="text-sm font-medium text-white">Published</p>
                <p className="text-[11px] text-slate-400">Uncheck to save as draft</p>
              </div>
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))}
                className="h-5 w-5 accent-indigo-500"
              />
            </label>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={closeForm} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingId ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      )}

      {/* List */}
      {loading ? (
        <LoadingSpinner label="Loading projects..." />
      ) : visibleProjects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects match this view"
          description="Add a new project or adjust the filter above."
          action={
            <button type="button" onClick={openCreate} className="btn-primary !py-2">
              <Plus className="h-4 w-4" />
              Add Project
            </button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {visibleProjects.map((project) => (
            <article key={project._id} className="glass-card flex flex-col overflow-hidden">
              <div className="relative aspect-[16/9] bg-surface-900">
                {project.screenshots?.[0]?.url ? (
                  <img
                    src={project.screenshots[0].url}
                    alt={project.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-500">
                    <FolderKanban className="h-8 w-8" />
                  </div>
                )}
                <div className="absolute left-3 top-3 flex items-center gap-1.5">
                  <ProjectStatusBadge status={project.status} />
                  <PublishBadge isPublished={project.isPublished} />
                  {project.featured && (
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-indigo-400/35 bg-indigo-500/25 text-indigo-200 backdrop-blur-md">
                      <Star className="h-3 w-3 fill-current" />
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-lg font-bold text-white">{project.title}</h3>
                <p className="mt-1.5 line-clamp-2 text-sm text-slate-400">
                  {project.summary || project.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(project.technologies || []).slice(0, 4).map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-white/[0.07] bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-slate-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex flex-1 items-end">
                  <div className="flex w-full items-center justify-between border-t border-white/[0.06] pt-4">
                  <button
                    type="button"
                    onClick={() => setPreviewProject(project)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300 hover:text-indigo-200"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => togglePublish(project)}
                      title={project.isPublished ? 'Unpublish' : 'Publish'}
                      className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.08] hover:text-white"
                    >
                      {project.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(project)}
                      aria-label={`Edit ${project.title}`}
                      className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.08] hover:text-indigo-200"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(project)}
                      aria-label={`Delete ${project.title}`}
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ProjectModal
        project={previewProject}
        onClose={() => setPreviewProject(null)}
        preview
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Project"
        description={`Delete "${deleteTarget?.title}" and its stored reference? This cannot be undone.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
