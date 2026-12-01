import { CheckCircle2, Info, AlertTriangle, X, ShieldAlert } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { ToastVariant } from '../../types/domain';

const ICON_MAP: Record<ToastVariant, typeof Info> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: ShieldAlert,
};

const STYLE_MAP: Record<ToastVariant, string> = {
  info: 'border-slate-200 bg-white text-slate-800',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
  danger: 'border-rose-200 bg-rose-50 text-rose-900',
};

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);
  const dismissToast = useAppStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="no-print fixed bottom-4 left-4 z-50 flex max-w-md flex-col gap-2"
    >
      {toasts.map((toast) => {
        const Icon = ICON_MAP[toast.variant];
        return (
          <div
            key={toast.id}
            className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm shadow-lg ${STYLE_MAP[toast.variant]}`}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded p-0.5 opacity-70 hover:opacity-100"
              aria-label="Tutup notifikasi"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
