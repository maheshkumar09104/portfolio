import React, { useEffect, useState } from 'react';
import { Award, Eye, EyeOff, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { adminPortfolioService } from '../services/portfolioService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../hooks/useToast';
import { LoadingSpinner } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { ConfirmModal } from './components/ConfirmModal';
import { FormField } from './components/FormField';
import { ImageUploader } from './components/ImageUploader';
import { PublishBadge } from './components/StatusBadge';
import { formatDate, toDateInputValue } from '../utils/formatters';

const EMPTY_CERT = {
  title: '',
  issuer: '',
  issueDate: '',
  expiryDate: '',
  credentialId: '',
  credentialUrl: '',
  description: '',
  image: { url: '', publicId: '' },
  order: 0,
  isPublished: true,
};

export function CertificationsManager() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CERT);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setItems(await adminPortfolioService.getCertifications());
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load certifications.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_CERT);
    setFormOpen(true);
  };

  const openEdit = (cert) => {
    setEditingId(cert._id);
    setForm({
      title: cert.title || '',
      issuer: cert.issuer || '',
      issueDate: toDateInputValue(cert.issueDate),
      expiryDate: toDateInputValue(cert.expiryDate),
      credentialId: cert.credentialId || '',
      credentialUrl: cert.credentialUrl || '',
      description: cert.description || '',
      image: cert.image || { url: '', publicId: '' },
      order: cert.order ?? 0,
      isPublished: cert.isPublished !== false,
    });
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_CERT);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.issuer.trim()) {
      toast.error('Title and issuing organization are required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        issuer: form.issuer.trim(),
        credentialId: form.credentialId.trim(),
        credentialUrl: form.credentialUrl.trim(),
        description: form.description.trim(),
        issueDate: form.issueDate || null,
        expiryDate: form.expiryDate || null,
        order: Number(form.order) || 0,
      };
      if (editingId) {
        const updated = await adminPortfolioService.updateCertification(editingId, payload);
        setItems((prev) => prev.map((c) => (c._id === editingId ? updated : c)));
        toast.success('Certification updated.');
      } else {
        const created = await adminPortfolioService.createCertification(payload);
        setItems((prev) => [created, ...prev]);
        toast.success('Certification added.');
      }
      closeForm();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save certification.'));
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (cert) => {
    try {
      const updated = await adminPortfolioService.updateCertification(cert._id, {
        isPublished: !cert.isPublished,
      });
      setItems((prev) => prev.map((c) => (c._id === cert._id ? updated : c)));
      toast.success(updated.isPublished ? 'Published.' : 'Moved to draft.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update status.'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminPortfolioService.deleteCertification(deleteTarget._id);
      setItems((prev) => prev.filter((c) => c._id !== deleteTarget._id));
      toast.success('Certification deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete certification.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Certifications</h1>
          <p className="mt-1 text-sm text-slate-400">
            Upload certificate images and manage verified credentials.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Certification
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="glass-card space-y-5 p-6">
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
            <h2 className="text-base font-bold text-white">
              {editingId ? 'Edit Certification' : 'Add Certification'}
            </h2>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.08] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Certificate Title" htmlFor="certTitle" required>
                  <input
                    id="certTitle"
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g., AWS Certified Developer"
                    className="input-field"
                  />
                </FormField>

                <FormField label="Issuing Organization" htmlFor="certIssuer" required>
                  <input
                    id="certIssuer"
                    type="text"
                    required
                    value={form.issuer}
                    onChange={(e) => setForm((p) => ({ ...p, issuer: e.target.value }))}
                    placeholder="e.g., Amazon Web Services"
                    className="input-field"
                  />
                </FormField>

                <FormField label="Issue Date" htmlFor="certIssueDate">
                  <input
                    id="certIssueDate"
                    type="date"
                    value={form.issueDate}
                    onChange={(e) => setForm((p) => ({ ...p, issueDate: e.target.value }))}
                    className="input-field"
                  />
                </FormField>

                <FormField label="Expiry Date" htmlFor="certExpiryDate" hint="Optional">
                  <input
                    id="certExpiryDate"
                    type="date"
                    value={form.expiryDate}
                    onChange={(e) => setForm((p) => ({ ...p, expiryDate: e.target.value }))}
                    className="input-field"
                  />
                </FormField>

                <FormField label="Credential ID" htmlFor="certId">
                  <input
                    id="certId"
                    type="text"
                    value={form.credentialId}
                    onChange={(e) => setForm((p) => ({ ...p, credentialId: e.target.value }))}
                    placeholder="Optional"
                    className="input-field"
                  />
                </FormField>

                <FormField label="Verification URL" htmlFor="certUrl">
                  <input
                    id="certUrl"
                    type="url"
                    value={form.credentialUrl}
                    onChange={(e) => setForm((p) => ({ ...p, credentialUrl: e.target.value }))}
                    placeholder="https://..."
                    className="input-field"
                  />
                </FormField>
              </div>

              <FormField label="Description" htmlFor="certDesc">
                <textarea
                  id="certDesc"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Optional details about skills validated"
                  className="input-field"
                />
              </FormField>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
                <div>
                  <p className="text-sm font-medium text-white">Published</p>
                  <p className="text-xs text-slate-400">Visible on the public portfolio.</p>
                </div>
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))}
                  className="h-5 w-5 accent-indigo-500"
                />
              </label>
            </div>

            <div className="lg:col-span-5">
              <ImageUploader
                label="Certificate Image"
                value={form.image}
                onChange={(image) => setForm((p) => ({ ...p, image }))}
                folder="certifications"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={closeForm} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingId ? 'Save Changes' : 'Add Certification'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingSpinner label="Loading certifications..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No certifications yet"
          description="Add your earned certifications to strengthen recruiter confidence."
          action={
            <button type="button" onClick={openCreate} className="btn-primary !py-2">
              <Plus className="h-4 w-4" />
              Add Certification
            </button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((cert) => (
            <article key={cert._id} className="glass-card flex flex-col overflow-hidden">
              <div className="relative aspect-[16/10] bg-surface-900">
                {cert.image?.url ? (
                  <img
                    src={cert.image.url}
                    alt={cert.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-500">
                    <Award className="h-8 w-8" />
                  </div>
                )}
                <div className="absolute left-3 top-3">
                  <PublishBadge isPublished={cert.isPublished} />
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-bold text-white">{cert.title}</h3>
                <p className="mt-1 text-sm text-indigo-300">{cert.issuer}</p>
                {cert.issueDate && (
                  <p className="mt-1 text-xs text-slate-400">{formatDate(cert.issueDate)}</p>
                )}
                <div className="mt-4 flex flex-1 items-end">
                  <div className="flex w-full items-center justify-end gap-1.5 border-t border-white/[0.06] pt-3">
                  <button
                    type="button"
                    onClick={() => togglePublish(cert)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.08] hover:text-white"
                  >
                    {cert.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(cert)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.08] hover:text-indigo-200"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cert)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Certification"
        description={`Delete "${deleteTarget?.title}"? This action cannot be undone.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
