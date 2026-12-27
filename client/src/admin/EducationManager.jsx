import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, GraduationCap, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { adminPortfolioService } from '../services/portfolioService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../hooks/useToast';
import { LoadingSpinner } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { ConfirmModal } from './components/ConfirmModal';
import { FormField } from './components/FormField';
import { PublishBadge } from './components/StatusBadge';
import { formatEducationYear, splitLines, validateYearRange } from '../utils/formatters';

const EMPTY_EDU = {
  institution: '',
  degree: '',
  fieldOfStudy: '',
  location: '',
  year: '',
  grade: '',
  description: '',
  achievementsText: '',
  order: 0,
  isPublished: true,
};

export function EducationManager() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_EDU);
  const [saving, setSaving] = useState(false);
  const [yearError, setYearError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setItems(await adminPortfolioService.getEducation());
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load education entries.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_EDU);
    setYearError('');
    setFormOpen(true);
  };

  const openEdit = (edu) => {
    const legacyFallback = formatEducationYear(edu);
    setEditingId(edu._id);
    setYearError('');
    setForm({
      institution: edu.institution || '',
      degree: edu.degree || '',
      fieldOfStudy: edu.fieldOfStudy || '',
      location: edu.location || '',
      year: edu.year || (/^\d{4}-\d{4}$/.test(legacyFallback) ? legacyFallback : ''),
      grade: edu.grade || '',
      description: edu.description || '',
      achievementsText: (edu.achievements || []).join('\n'),
      order: edu.order ?? 0,
      isPublished: edu.isPublished !== false,
    });
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setYearError('');
    setForm(EMPTY_EDU);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.institution.trim() || !form.degree.trim()) {
      toast.error('Institution and degree are required.');
      return;
    }

    const trimmedYear = form.year.trim();
    const yearValidationMsg = validateYearRange(trimmedYear);
    if (yearValidationMsg) {
      setYearError(yearValidationMsg);
      toast.error(yearValidationMsg);
      return;
    }
    setYearError('');

    setSaving(true);
    try {
      const payload = {
        institution: form.institution.trim(),
        degree: form.degree.trim(),
        fieldOfStudy: form.fieldOfStudy.trim(),
        location: form.location.trim(),
        year: trimmedYear,
        grade: form.grade.trim(),
        description: form.description.trim(),
        achievements: splitLines(form.achievementsText),
        order: Number(form.order) || 0,
        isPublished: form.isPublished,
      };
      if (editingId) {
        const updated = await adminPortfolioService.updateEducation(editingId, payload);
        setItems((prev) => prev.map((x) => (x._id === editingId ? updated : x)));
        toast.success('Education updated.');
      } else {
        const created = await adminPortfolioService.createEducation(payload);
        setItems((prev) => [created, ...prev]);
        toast.success('Education added.');
      }
      closeForm();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save education.'));
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (item) => {
    try {
      const updated = await adminPortfolioService.updateEducation(item._id, {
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
      await adminPortfolioService.deleteEducation(deleteTarget._id);
      setItems((prev) => prev.filter((x) => x._id !== deleteTarget._id));
      toast.success('Education entry deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete education.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Education Management</h1>
          <p className="mt-1 text-sm text-slate-400">
            Maintain your degrees, institutions, GPA/grades, and academic achievements.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Education
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="glass-card space-y-5 p-6">
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
            <h2 className="text-base font-bold text-white">
              {editingId ? 'Edit Education' : 'Add Education'}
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
            <FormField label="Institution" htmlFor="eduInst" required>
              <input
                id="eduInst"
                type="text"
                required
                value={form.institution}
                onChange={(e) => setForm((p) => ({ ...p, institution: e.target.value }))}
                placeholder="University / College name"
                className="input-field"
              />
            </FormField>

            <FormField label="Degree" htmlFor="eduDegree" required>
              <input
                id="eduDegree"
                type="text"
                required
                value={form.degree}
                onChange={(e) => setForm((p) => ({ ...p, degree: e.target.value }))}
                placeholder="e.g., B.Tech / B.S."
                className="input-field"
              />
            </FormField>

            <FormField label="Field of Study" htmlFor="eduField">
              <input
                id="eduField"
                type="text"
                value={form.fieldOfStudy}
                onChange={(e) => setForm((p) => ({ ...p, fieldOfStudy: e.target.value }))}
                placeholder="e.g., Computer Science"
                className="input-field"
              />
            </FormField>

            <FormField label="Location" htmlFor="eduLocation">
              <input
                id="eduLocation"
                type="text"
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                placeholder="City, Country"
                className="input-field"
              />
            </FormField>

            <FormField
              label="Year"
              htmlFor="eduYear"
              hint="Format: YYYY-YYYY (e.g., 2024-2028)"
              error={yearError}
            >
              <input
                id="eduYear"
                type="text"
                inputMode="numeric"
                pattern="\d{4}-\d{4}"
                maxLength={9}
                value={form.year}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((p) => ({ ...p, year: val }));
                  if (yearError) setYearError(validateYearRange(val));
                }}
                onBlur={() => setYearError(validateYearRange(form.year))}
                placeholder="2024-2028"
                title="Enter a year range in YYYY-YYYY format, e.g. 2024-2028"
                className={`input-field ${yearError ? 'border-rose-500/70 focus:border-rose-400 focus:ring-rose-500/25' : ''}`}
              />
            </FormField>

            <FormField label="Grade / CGPA" htmlFor="eduGrade">
              <input
                id="eduGrade"
                type="text"
                value={form.grade}
                onChange={(e) => setForm((p) => ({ ...p, grade: e.target.value }))}
                placeholder="e.g., CGPA: 8.9 / 10"
                className="input-field"
              />
            </FormField>
          </div>

          <FormField label="Display Order" htmlFor="eduOrder">
            <input
              id="eduOrder"
              type="number"
              value={form.order}
              onChange={(e) => setForm((p) => ({ ...p, order: e.target.value }))}
              className="input-field max-w-xs"
            />
          </FormField>

          <FormField label="Description" htmlFor="eduDesc">
            <textarea
              id="eduDesc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Relevant coursework or focus areas"
              className="input-field"
            />
          </FormField>

          <FormField label="Academic Achievements" htmlFor="eduAch" hint="One item per line">
            <textarea
              id="eduAch"
              rows={3}
              value={form.achievementsText}
              onChange={(e) => setForm((p) => ({ ...p, achievementsText: e.target.value }))}
              placeholder="Dean's List 2024&#10;First place in Annual Hackathon"
              className="input-field"
            />
          </FormField>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
            <span className="text-sm font-medium text-white">Published</span>
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))}
              className="h-5 w-5 accent-indigo-500"
            />
          </label>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={closeForm} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingId ? 'Save Changes' : 'Add Education'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingSpinner label="Loading education..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No education entries yet"
          description="Add your college and degree details."
          action={
            <button type="button" onClick={openCreate} className="btn-primary !py-2">
              <Plus className="h-4 w-4" />
              Add Education
            </button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {items.map((edu) => (
            <article key={edu._id} className="glass-card p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <PublishBadge isPublished={edu.isPublished} />
                  </div>
                  <h3 className="text-lg font-bold text-white">{edu.degree}</h3>
                  {edu.fieldOfStudy && (
                    <p className="text-sm text-indigo-300">{edu.fieldOfStudy}</p>
                  )}
                  <p className="mt-1 text-sm text-slate-300">{edu.institution}</p>
                  {formatEducationYear(edu) && (
                    <p className="mt-1 font-mono text-xs text-slate-400">
                      {formatEducationYear(edu)}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => togglePublish(edu)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.08] hover:text-white"
                  >
                    {edu.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(edu)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.08] hover:text-indigo-200"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(edu)}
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
        title="Delete Education Entry"
        description={`Delete "${deleteTarget?.degree}" from "${deleteTarget?.institution}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
