import React, { useEffect, useState } from 'react';
import { Briefcase, Eye, EyeOff, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { adminPortfolioService } from '../services/portfolioService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../hooks/useToast';
import { LoadingSpinner } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { ConfirmModal } from './components/ConfirmModal';
import { FormField } from './components/FormField';
import { PublishBadge } from './components/StatusBadge';
import {
  EMPLOYMENT_TYPES,
  formatDateRange,
  splitCommaList,
  splitLines,
  toDateInputValue,
} from '../utils/formatters';

const EMPTY_EXP = {
  role: '',
  company: '',
  employmentType: 'Internship',
  location: '',
  startDate: '',
  endDate: '',
  isCurrent: false,
  description: '',
  highlightsText: '',
  technologiesText: '',
  companyUrl: '',
  order: 0,
  isPublished: true,
};

export function ExperienceManager() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_EXP);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setItems(await adminPortfolioService.getExperience());
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load experience entries.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_EXP);
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      role: item.role || '',
      company: item.company || '',
      employmentType: item.employmentType || 'Internship',
      location: item.location || '',
      startDate: toDateInputValue(item.startDate),
      endDate: toDateInputValue(item.endDate),
      isCurrent: Boolean(item.isCurrent),
      description: item.description || '',
      highlightsText: (item.highlights || []).join('\n'),
      technologiesText: (item.technologies || []).join(', '),
      companyUrl: item.companyUrl || '',
      order: item.order ?? 0,
      isPublished: item.isPublished !== false,
    });
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_EXP);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.role.trim() || !form.company.trim() || !form.startDate) {
      toast.error('Role, company, and start date are required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        role: form.role.trim(),
        company: form.company.trim(),
        employmentType: form.employmentType,
        location: form.location.trim(),
        startDate: form.startDate,
        endDate: form.isCurrent ? null : form.endDate || null,
        isCurrent: form.isCurrent,
        description: form.description.trim(),
        highlights: splitLines(form.highlightsText),
        technologies: splitCommaList(form.technologiesText),
        companyUrl: form.companyUrl.trim(),
        order: Number(form.order) || 0,
        isPublished: form.isPublished,
      };
      if (editingId) {
        const updated = await adminPortfolioService.updateExperience(editingId, payload);
        setItems((prev) => prev.map((x) => (x._id === editingId ? updated : x)));
        toast.success('Experience updated.');
      } else {
        const created = await adminPortfolioService.createExperience(payload);
        setItems((prev) => [created, ...prev]);
        toast.success('Experience added.');
      }
      closeForm();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save experience.'));
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (item) => {
    try {
      const updated = await adminPortfolioService.updateExperience(item._id, {
        isPublished: !item.isPublished,
      });
      setItems((prev) => prev.map((x) => (x._id === item._id ? updated : x)));
      toast.success(updated.isPublished ? 'Published.' : 'Moved to draft.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update status.'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminPortfolioService.deleteExperience(deleteTarget._id);
      setItems((prev) => prev.filter((x) => x._id !== deleteTarget._id));
      toast.success('Experience deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete experience.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Experience Management</h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage internships, full-time roles, freelance work, and key impact bullets.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Experience
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="glass-card space-y-5 p-6">
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
            <h2 className="text-base font-bold text-white">
              {editingId ? 'Edit Experience' : 'Add Experience'}
            </h2>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.08] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FormField label="Role / Title" htmlFor="expRole" required>
              <input
                id="expRole"
                type="text"
                required
                value={form.role}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                placeholder="e.g., Software Engineering Intern"
                className="input-field"
              />
            </FormField>

            <FormField label="Company / Organization" htmlFor="expCompany" required>
              <input
                id="expCompany"
                type="text"
                required
                value={form.company}
                onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
                placeholder="Company name"
                className="input-field"
              />
            </FormField>

            <FormField label="Employment Type" htmlFor="expType">
              <select
                id="expType"
                value={form.employmentType}
                onChange={(e) => setForm((p) => ({ ...p, employmentType: e.target.value }))}
                className="input-field"
              >
                {EMPLOYMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Location" htmlFor="expLocation">
              <input
                id="expLocation"
                type="text"
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                placeholder="Remote / City, Country"
                className="input-field"
              />
            </FormField>

            <FormField label="Start Date" htmlFor="expStart" required>
              <input
                id="expStart"
                type="date"
                required
                value={form.startDate}
                onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
                className="input-field"
              />
            </FormField>

            <FormField label="End Date" htmlFor="expEnd">
              <input
                id="expEnd"
                type="date"
                disabled={form.isCurrent}
                value={form.isCurrent ? '' : form.endDate}
                onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                className="input-field"
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Company URL" htmlFor="expUrl">
              <input
                id="expUrl"
                type="url"
                value={form.companyUrl}
                onChange={(e) => setForm((p) => ({ ...p, companyUrl: e.target.value }))}
                placeholder="https://company.com"
                className="input-field"
              />
            </FormField>

            <FormField label="Technologies Used" htmlFor="expTech" hint="Comma-separated">
              <input
                id="expTech"
                type="text"
                value={form.technologiesText}
                onChange={(e) => setForm((p) => ({ ...p, technologiesText: e.target.value }))}
                placeholder="React, Node.js, PostgreSQL"
                className="input-field"
              />
            </FormField>
          </div>

          <FormField label="Summary Description" htmlFor="expDesc">
            <textarea
              id="expDesc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Brief overview of your role and team"
              className="input-field"
            />
          </FormField>

          <FormField label="Key Highlights" htmlFor="expHighlights" hint="One achievement per line">
            <textarea
              id="expHighlights"
              rows={4}
              value={form.highlightsText}
              onChange={(e) => setForm((p) => ({ ...p, highlightsText: e.target.value }))}
              placeholder="Built REST APIs reducing response times by 35%&#10;Automated CI/CD deployment pipeline"
              className="input-field"
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
              <span className="text-sm font-medium text-white">Currently working here</span>
              <input
                type="checkbox"
                checked={form.isCurrent}
                onChange={(e) => setForm((p) => ({ ...p, isCurrent: e.target.checked }))}
                className="h-5 w-5 accent-indigo-500"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
              <span className="text-sm font-medium text-white">Published</span>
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
              {editingId ? 'Save Changes' : 'Add Experience'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingSpinner label="Loading experience..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No experience entries yet"
          description="Add your internships and roles to build your career timeline."
          action={
            <button type="button" onClick={openCreate} className="btn-primary !py-2">
              <Plus className="h-4 w-4" />
              Add Experience
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <article key={item._id} className="glass-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-white">{item.role}</h3>
                    <span className="badge border-indigo-400/25 bg-indigo-500/10 text-indigo-200">
                      {item.employmentType}
                    </span>
                    <PublishBadge isPublished={item.isPublished} />
                  </div>
                  <p className="mt-1 text-sm text-slate-300">
                    {item.company}
                    {item.location ? ` · ${item.location}` : ''}
                  </p>
                  <p className="mt-1 font-mono text-xs text-slate-400">
                    {formatDateRange(item.startDate, item.endDate, item.isCurrent)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => togglePublish(item)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.08] hover:text-white"
                  >
                    {item.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.08] hover:text-indigo-200"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Experience Entry"
        description={`Delete "${deleteTarget?.role}" at "${deleteTarget?.company}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
