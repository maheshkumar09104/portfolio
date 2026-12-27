import React, { useEffect, useRef } from 'react';
import { Award, Calendar, ExternalLink, X } from 'lucide-react';
import { formatDate, isSafeHttpUrl } from '../utils/formatters';

export function CertificateModal({ certification, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (certification) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [certification]);

  if (!certification) return null;

  const hasVerifyUrl = isSafeHttpUrl(certification.credentialUrl);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="cert-modal-title"
      className="w-full max-w-3xl overflow-visible rounded-3xl"
    >
      <div className="max-h-[88vh] overflow-y-auto rounded-3xl border border-white/[0.12] bg-surface-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-300">
            <Award className="h-4 w-4" aria-hidden="true" />
            Certification
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificate preview"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.1] text-slate-300 transition-colors hover:bg-white/[0.1] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          {certification.image?.url && (
            <div className="mb-6 overflow-hidden rounded-2xl border border-white/[0.08] bg-surface-950">
              <img
                src={certification.image.url}
                alt={`${certification.title} certificate`}
                className="max-h-[55vh] w-full object-contain"
              />
            </div>
          )}

          <h3 id="cert-modal-title" className="text-2xl font-bold text-white">
            {certification.title}
          </h3>
          <p className="mt-1.5 text-base font-medium text-indigo-300">{certification.issuer}</p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-400">
            {certification.issueDate && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                Issued {formatDate(certification.issueDate)}
              </span>
            )}
            {certification.credentialId && (
              <span className="font-mono text-xs text-slate-400">
                ID: {certification.credentialId}
              </span>
            )}
          </div>

          {certification.description && (
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              {certification.description}
            </p>
          )}

          {hasVerifyUrl && (
            <div className="mt-6">
              <a
                href={certification.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary !py-2 !text-sm"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Verify Credential
              </a>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
