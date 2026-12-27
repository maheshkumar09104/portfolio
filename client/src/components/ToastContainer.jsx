import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '../hooks/useToast';

const TOAST_STYLES = {
  success: {
    icon: CheckCircle2,
    classes: 'border-emerald-500/35 bg-surface-900/95 text-emerald-200',
    iconClass: 'text-emerald-400',
  },
  error: {
    icon: AlertCircle,
    classes: 'border-rose-500/35 bg-surface-900/95 text-rose-200',
    iconClass: 'text-rose-400',
  },
  warning: {
    icon: AlertTriangle,
    classes: 'border-amber-500/35 bg-surface-900/95 text-amber-200',
    iconClass: 'text-amber-400',
  },
  info: {
    icon: Info,
    classes: 'border-indigo-500/35 bg-surface-900/95 text-indigo-200',
    iconClass: 'text-indigo-400',
  },
};

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-[min(92vw,24rem)] flex-col gap-2.5"
    >
      <AnimatePresence initial={false}>
        {toasts.map((item) => {
          const style = TOAST_STYLES[item.type] || TOAST_STYLES.info;
          const Icon = style.icon;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-md ${style.classes}`}
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconClass}`} aria-hidden="true" />
              <p className="flex-1 leading-relaxed text-slate-100">{item.message}</p>
              <button
                type="button"
                onClick={() => removeToast(item.id)}
                className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
