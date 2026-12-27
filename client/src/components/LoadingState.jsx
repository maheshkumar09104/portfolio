import React from 'react';
import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading...', className = '' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 py-16 text-slate-400 ${className}`}
    >
      <Loader2 className="h-7 w-7 animate-spin text-indigo-400" aria-hidden="true" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function FullPageLoader({ label = 'Loading portfolio...' }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-surface-950 px-6">
      <div className="pointer-events-none absolute inset-0 bg-radial-aura" aria-hidden="true" />
      <div className="relative flex flex-col items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-400/25 bg-indigo-500/10 shadow-glow">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-300" aria-hidden="true" />
        </div>
        <p className="text-sm font-medium text-slate-300">{label}</p>
      </div>
    </div>
  );
}

export function SkeletonCard({ lines = 3 }) {
  return (
    <div className="glass-card animate-pulse p-6" aria-hidden="true">
      <div className="h-4 w-1/3 rounded-md bg-white/[0.08]" />
      <div className="mt-4 space-y-2.5">
        {Array.from({ length: lines }).map((_, idx) => (
          <div
            key={idx}
            className="h-3 rounded-md bg-white/[0.05]"
            style={{ width: `${92 - idx * 14}%` }}
          />
        ))}
      </div>
    </div>
  );
}
