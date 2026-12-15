interface StatusBadgeProps {
  status: "Active" | "On Leave" | "Inactive";
}

const statusStyles = {
  Active: "bg-success-100 text-success-700",
  "On Leave": "bg-warning-100 text-warning-700",
  Inactive: "bg-error-100 text-error-700",
} as const;

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[status]}`}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

interface DepartmentBadgeProps {
  department: string;
}

export function DepartmentBadge({ department }: DepartmentBadgeProps) {
  return (
    <span className="inline-flex items-center rounded-full bg-peach px-2.5 py-1 text-xs font-medium text-ink-700">
      {department}
    </span>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-1 px-6 py-16 text-center">
      <p className="font-display text-lg font-semibold text-ink-950">{title}</p>
      <p className="max-w-sm text-sm text-ink-500">{description}</p>
    </div>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      <p className="font-display text-lg font-semibold text-error-700">Something went wrong</p>
      <p className="max-w-sm text-sm text-ink-500">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink-900 transition-colors hover:border-ink-500"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function SkeletonRows({ rows = 5 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-3 p-6" aria-hidden>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="h-10 animate-pulse rounded-lg bg-peach/70" />
      ))}
    </div>
  );
}

interface ToastState {
  message: string;
  tone: "success" | "error";
}

export function Toast({ toast, onDismiss }: { toast: ToastState | null; onDismiss: () => void }) {
  if (!toast) return null;
  const tones = {
    success: "bg-ink-950 text-ivory",
    error: "bg-error-700 text-white",
  } as const;
  return (
    <div
      role="status"
      className={`fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-3 rounded-full px-5 py-3 text-sm font-medium shadow-card ${tones[toast.tone]}`}
    >
      {toast.message}
      <button
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="rounded-full p-1 opacity-70 transition-opacity hover:opacity-100"
      >
        <svg viewBox="0 0 20 20" fill="none" className="size-3.5" aria-hidden>
          <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}

export type { ToastState };
