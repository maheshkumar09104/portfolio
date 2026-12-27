import React from 'react';

export function PublishBadge({ isPublished }) {
  return isPublished ? (
    <span className="badge border-emerald-400/30 bg-emerald-500/15 text-emerald-200">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
      Published
    </span>
  ) : (
    <span className="badge border-amber-400/30 bg-amber-500/15 text-amber-200">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
      Draft
    </span>
  );
}

export function ProjectStatusBadge({ status }) {
  return status === 'Deployed' ? (
    <span className="badge border-emerald-400/30 bg-emerald-500/10 text-emerald-200">
      Deployed
    </span>
  ) : (
    <span className="badge border-sky-400/30 bg-sky-500/10 text-sky-200">
      Completed
    </span>
  );
}

export function LearningStatusBadge({ status }) {
  const styles = {
    Completed: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
    'In Progress': 'border-amber-400/30 bg-amber-500/10 text-amber-200',
    'Not Started': 'border-slate-500/30 bg-slate-500/10 text-slate-300',
  };
  return <span className={`badge ${styles[status] || styles.Completed}`}>{status}</span>;
}
