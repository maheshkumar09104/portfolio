import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, ArrowLeft } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export function PublicLayout({ profile, resume, preview = false, children }) {
  return (
    <div className="relative min-h-screen bg-surface-950 text-slate-100">
      {/* Subtle ambient background gradients */}
      <div
        className="pointer-events-none fixed inset-0 bg-radial-aura"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-0 bg-subtle-grid bg-grid-pattern opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)]"
        aria-hidden="true"
      />

      {preview && (
        <div className="fixed inset-x-0 top-0 z-50 flex h-10 items-center justify-between border-b border-amber-400/30 bg-amber-500/15 px-4 text-xs font-medium text-amber-100 backdrop-blur-md sm:px-6">
          <span className="inline-flex items-center gap-2">
            <Eye className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            Admin Preview Mode — Unpublished drafts are visible only to you.
          </span>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1 rounded-md bg-amber-400/20 px-2.5 py-1 text-amber-100 transition-colors hover:bg-amber-400/30"
          >
            <ArrowLeft className="h-3 w-3" />
            Back to Dashboard
          </Link>
        </div>
      )}

      <Navbar profile={profile} resume={resume} preview={preview} />
      <main className={`relative ${preview ? 'pt-10' : ''}`}>{children}</main>
      <Footer profile={profile} />
    </div>
  );
}
