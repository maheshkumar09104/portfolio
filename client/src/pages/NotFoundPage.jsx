import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-surface-950 px-6 text-center">
      <div className="pointer-events-none absolute inset-0 bg-radial-aura" aria-hidden="true" />
      <div className="relative max-w-md">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/30 bg-indigo-500/10 text-indigo-300">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="font-mono text-sm font-semibold text-indigo-300">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">Page Not Found</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/" className="btn-primary mt-7">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Return to Portfolio
        </Link>
      </div>
    </div>
  );
}
