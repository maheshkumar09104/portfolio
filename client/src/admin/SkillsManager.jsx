import React, { useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { adminPortfolioService } from '../services/portfolioService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../hooks/useToast';
import { LoadingSpinner } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { ConfirmModal } from './components/ConfirmModal';
import { FormField } from './components/FormField';
import { LearningStatusBadge, PublishBadge } from './components/StatusBadge';
import { LEARNING_STATUSES, SKILL_CATEGORIES } from '../utils/formatters';

const EMPTY_SKILL = {
  name: '',
  category: 'Programming',
  hasProficiency: false,
  proficiency: 75,
  learningStatus: 'Completed',
  order: 0,
  isPublished: true,
};

export function SkillsManager() {
  const { toast } = useToast();
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_SKILL);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadSkills = async () => {
    setLoading(true);
    try {
      const list = await adminPortfolioService.getSkills();
      setSkills(list);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load skills.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSkills();
  }, []);

  const filtered = useMemo(() => {
    if (categoryFilter === 'All') return skills;
    return skills.filter((s) => s.category === categoryFilter);
  }, [skills, categoryFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_SKILL);
    setFormOpen(true);
  };

  const openEdit = (skill) => {
    const hasProf = typeof skill.proficiency === 'number' && !Number.isNaN(skill.proficiency);
    setEditingId(skill._id);
    setForm({
      name: skill.name || '',
      category: skill.category || 'Programming',
      hasProficiency: hasProf,
      proficiency: hasProf ? skill.proficiency : 75,
      learningStatus: skill.learningStatus || 'Completed',
      order: skill.order ?? 0,
      isPublished: skill.isPublished !== false,
    });
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_SKILL);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Skill name is required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        category: form.category,
        proficiency: form.hasProficiency ? Number(form.proficiency) : null,
        learningStatus: form.learningStatus,
        order: Number(form.order) || 0,
        isPublished: form.isPublished,
      };
      if (editingId) {
        const updated = await adminPortfolioService.updateSkill(editingId, payload);
        setSkills((prev) => prev.map((s) => (s._id === editingId ? updated : s)));
        toast.success('Skill updated.');
      } else {
        const created = await adminPortfolioService.createSkill(payload);
        setSkills((prev) => [...prev, created]);
        toast.success('Skill added.');
      }
      closeForm();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save skill.'));
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (skill) => {
    try {
      const updated = await adminPortfolioService.updateSkill(skill._id, {
        isPublished: !skill.isPublished,
      });
      setSkills((prev) => prev.map((s) => (s._id === skill._id ? updated : s)));
      toast.success(updated.isPublished ? 'Skill published.' : 'Skill moved to draft.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update visibility.'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminPortfolioService.deleteSkill(deleteTarget._id);
      setSkills((prev) => prev.filter((s) => s._id !== deleteTarget._id));
      toast.success('Skill deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete skill.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Skills Management</h1>
          <p className="mt-1 text-sm text-slate-400">
            Organize skills by category, track learning progress, and optionally display proficiency.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Skill
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {['All', ...SKILL_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              categoryFilter === cat
                ? 'border-indigo-400/50 bg-indigo-500/20 text-white'
                : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Create / Edit Form */}
      {formOpen && (
        <form onSubmit={handleSubmit} className="glass-card space-y-5 p-6">
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
            <h2 className="text-base font-bold text-white">
              {editingId ? 'Edit Skill' : 'Add New Skill'}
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

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <FormField label="Skill Name" htmlFor="skillName" required>
              <input
                id="skillName"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g., TypeScript"
                className="input-field"
              />
            </FormField>

            <FormField label="Category" htmlFor="skillCategory" required>
              <select
                id="skillCategory"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="input-field"
              >
                {SKILL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Learning Status" htmlFor="skillStatus">
              <select
                id="skillStatus"
                value={form.learningStatus}
                onChange={(e) => setForm((p) => ({ ...p, learningStatus: e.target.value }))}
                className="input-field"
              >
                {LEARNING_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Sort Order" htmlFor="skillOrder">
              <input
                id="skillOrder"
                type="number"
                value={form.order}
                onChange={(e) => setForm((p) => ({ ...p, order: e.target.value }))}
                className="input-field"
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
              <label className="flex cursor-pointer items-center justify-between gap-2 text-sm font-medium text-slate-200">
                <span>Include Proficiency Score (optional)</span>
                <input
                  type="checkbox"
                  checked={form.hasProficiency}
                  onChange={(e) => setForm((p) => ({ ...p, hasProficiency: e.target.checked }))}
                  className="h-4 w-4 accent-indigo-500"
                />
              </label>
              {form.hasProficiency && (
                <div className="flex items-center gap-3 pt-2">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={form.proficiency}
                    onChange={(e) => setForm((p) => ({ ...p, proficiency: Number(e.target.value) }))}
                    className="flex-1 accent-indigo-500"
                  />
                  <span className="w-12 text-right font-mono text-xs text-indigo-300">
                    {form.proficiency}%
                  </span>
                </div>
              )}
              <p className="text-[11px] text-slate-500">
                Public portfolio displays proficiency bars only when explicitly enabled.
              </p>
            </div>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
              <div>
                <p className="text-sm font-medium text-white">Published</p>
                <p className="text-xs text-slate-400">Visible on the public portfolio immediately.</p>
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
            <button type="button" onClick={closeForm} className="btn-secondary !py-2">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary !py-2">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingId ? 'Save Changes' : 'Create Skill'}
            </button>
          </div>
        </form>
      )}

      {/* List */}
      {loading ? (
        <LoadingSpinner label="Loading skills..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No skills found"
          description="Add your technical skills to showcase your strengths to recruiters."
          action={
            <button type="button" onClick={openCreate} className="btn-primary !py-2">
              <Plus className="h-4 w-4" />
              Add First Skill
            </button>
          }
        />
      ) : (
        <div className="glass-card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] text-xs uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3.5 font-semibold">Skill</th>
                <th className="px-5 py-3.5 font-semibold">Category</th>
                <th className="px-5 py-3.5 font-semibold">Proficiency</th>
                <th className="px-5 py-3.5 font-semibold">Learning</th>
                <th className="px-5 py-3.5 font-semibold">Visibility</th>
                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {filtered.map((skill) => (
                <tr key={skill._id} className="transition-colors hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5 font-semibold text-white">{skill.name}</td>
                  <td className="px-5 py-3.5 text-slate-300">{skill.category}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-indigo-300">
                    {typeof skill.proficiency === 'number' ? `${skill.proficiency}%` : '—'}
                  </td>
                  <td className="px-5 py-3.5">
                    <LearningStatusBadge status={skill.learningStatus} />
                  </td>
                  <td className="px-5 py-3.5">
                    <PublishBadge isPublished={skill.isPublished} />
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => togglePublish(skill)}
                        title={skill.isPublished ? 'Unpublish (move to draft)' : 'Publish'}
                        className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.08] hover:text-white"
                      >
                        {skill.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(skill)}
                        aria-label={`Edit ${skill.name}`}
                        className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.08] hover:text-indigo-200"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(skill)}
                        aria-label={`Delete ${skill.name}`}
                        className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Skill"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
