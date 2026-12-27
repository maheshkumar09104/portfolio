import React, { useEffect, useId, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  FileUp,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import { adminPortfolioService } from '../services/portfolioService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../hooks/useToast';
import { LoadingSpinner } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { ConfirmModal } from './components/ConfirmModal';
import { FormField } from './components/FormField';
import { PublishBadge } from './components/StatusBadge';
import { formatDate, formatFileSize, isSafeHttpUrl } from '../utils/formatters';

export function ResumeManager() {
  const { toast } = useToast();
  const fileInputId = useId();
  const fileRef = useRef(null);

  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [title, setTitle] = useState('Software Engineer Resume');
  const [version, setVersion] = useState('');
  const [notes, setNotes] = useState('');
  const [fileInfo, setFileInfo] = useState(null);
  const [manualUrl, setManualUrl] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [isPublished, setIsPublished] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      setResumes(await adminPortfolioService.getResumes());
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load resumes.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!allowed.includes(file.type)) {
      toast.error('Please upload a PDF or Word document (.pdf, .doc, .docx).');
      e.target.value = '';
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('Resume file must be 10 MB or smaller.');
      e.target.value = '';
      return;
    }

    setUploading(true);
    try {
      const uploaded = await adminPortfolioService.uploadResumeFile(file);
      setFileInfo(uploaded);
      toast.success('Resume uploaded. Click "Save Resume" to activate it.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Upload failed. You can also paste a direct HTTPS PDF URL.'));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const resolvedFile = fileInfo
      ? fileInfo
      : isSafeHttpUrl(manualUrl.trim())
        ? { url: manualUrl.trim(), publicId: '', originalName: title.trim(), format: 'pdf', resourceType: 'raw' }
        : null;

    if (!resolvedFile) {
      toast.error('Upload a resume file or provide a valid HTTPS resume URL.');
      return;
    }

    setSaving(true);
    try {
      await adminPortfolioService.createResume({
        title: title.trim() || 'Latest Resume',
        version: version.trim(),
        notes: notes.trim(),
        file: resolvedFile,
        isActive,
        isPublished,
      });
      toast.success('Resume saved successfully.');
      setFileInfo(null);
      setManualUrl('');
      setVersion('');
      setNotes('');
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save resume.'));
    } finally {
      setSaving(false);
    }
  };

  const setAsActive = async (resume) => {
    try {
      await adminPortfolioService.updateResume(resume._id, {
        isActive: true,
        isPublished: true,
      });
      toast.success(`"${resume.title}" is now the active public resume.`);
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to activate resume.'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminPortfolioService.deleteResume(deleteTarget._id);
      setResumes((prev) => prev.filter((r) => r._id !== deleteTarget._id));
      toast.success('Resume deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete resume.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Resume Management</h1>
        <p className="mt-1 text-sm text-slate-400">
          Upload and replace your latest resume. Only the active, published resume is shown to visitors.
        </p>
      </div>

      {/* Upload / Add Card */}
      <form onSubmit={handleSave} className="glass-card space-y-5 p-6">
        <h2 className="text-base font-bold text-white">Upload New Resume</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Resume Title" htmlFor="resTitle" required>
            <input
              id="resTitle"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Full-Stack Developer Resume"
              className="input-field"
            />
          </FormField>

          <FormField label="Version Tag" htmlFor="resVersion" hint="Optional (e.g., v2.1 or 2026-Q4)">
            <input
              id="resVersion"
              type="text"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              placeholder="e.g., 2026.1"
              className="input-field"
            />
          </FormField>
        </div>

        <FormField label="Notes" htmlFor="resNotes" hint="Optional short note displayed in the resume card">
          <input
            id="resNotes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Highlights updated with latest cloud certifications"
            className="input-field"
          />
        </FormField>

        {/* File upload drop zone */}
        <label
          htmlFor={fileInputId}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-8 text-center transition-colors hover:border-indigo-400/50 hover:bg-indigo-500/[0.05] ${
            uploading ? 'pointer-events-none opacity-60' : ''
          }`}
        >
          {uploading ? (
            <Loader2 className="h-7 w-7 animate-spin text-indigo-300" />
          ) : (
            <FileUp className="h-7 w-7 text-indigo-300" aria-hidden="true" />
          )}
          <span className="text-sm font-medium text-white">
            {uploading
              ? 'Uploading resume to Cloudinary...'
              : fileInfo
                ? `Uploaded: ${fileInfo.originalName || 'Resume file'}`
                : 'Click to upload PDF or DOCX'}
          </span>
          <span className="text-xs text-slate-500">PDF, DOC, or DOCX · Max 10 MB</span>
        </label>
        <input
          ref={fileRef}
          id={fileInputId}
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFileUpload}
          className="sr-only"
        />

        <FormField
          label="Or Direct Resume URL"
          htmlFor="resManualUrl"
          hint="Optional alternative if Cloudinary credentials are not yet configured"
        >
          <input
            id="resManualUrl"
            type="url"
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            placeholder="https://example.com/your-resume.pdf"
            className="input-field"
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
            <div>
              <p className="text-sm font-medium text-white">Set as Active Resume</p>
              <p className="text-xs text-slate-400">Replaces the previous active download link.</p>
            </div>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-5 w-5 accent-indigo-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
            <div>
              <p className="text-sm font-medium text-white">Published</p>
              <p className="text-xs text-slate-400">Allow visitors to download.</p>
            </div>
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-5 w-5 accent-indigo-500"
            />
          </label>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving || uploading} className="btn-primary">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Save Resume
          </button>
        </div>
      </form>

      {/* Saved Resumes */}
      {loading ? (
        <LoadingSpinner label="Loading resumes..." />
      ) : resumes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No resumes uploaded yet"
          description="Upload your resume above to enable the Download Resume button on your portfolio."
        />
      ) : (
        <div className="space-y-3">
          {resumes.map((resume) => (
            <article
              key={resume._id}
              className="glass-card flex flex-wrap items-center justify-between gap-4 p-5"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-500/10 text-indigo-300">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-white">{resume.title}</h3>
                    {resume.isActive && (
                      <span className="badge border-emerald-400/35 bg-emerald-500/15 text-emerald-200">
                        <CheckCircle2 className="h-3 w-3" />
                        Active
                      </span>
                    )}
                    <PublishBadge isPublished={resume.isPublished} />
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {[
                      resume.version && `v${resume.version}`,
                      resume.file?.format?.toUpperCase(),
                      formatFileSize(resume.file?.bytes),
                      formatDate(resume.updatedAt),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isSafeHttpUrl(resume.file?.url) && (
                  <a
                    href={resume.file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary !px-3 !py-2 !text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Open
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {!resume.isActive && (
                  <button
                    type="button"
                    onClick={() => setAsActive(resume)}
                    className="btn-secondary !px-3 !py-2 !text-xs"
                  >
                    Set Active
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDeleteTarget(resume)}
                  aria-label={`Delete ${resume.title}`}
                  className="rounded-xl p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Resume"
        description={`Delete "${deleteTarget?.title}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
