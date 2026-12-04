// Shared presentational pieces: loading, error and empty states,
// status chips, and small formatting helpers. All copy is English.

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDate(value: string | null | undefined): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatNumber(value: number | null | undefined, digits = 0): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function formatPct(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  return `${(value * 100).toFixed(1)}%`;
}

export function Loading({ label = 'Loading live SN6 data…' }: { label?: string }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-5 py-10 text-center text-sm text-zinc-400">
      {label}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-xl border border-red-900/60 bg-red-950/30 px-5 py-8 text-center">
      <p className="text-sm font-semibold text-red-300">SN6 data unavailable right now</p>
      <p className="mt-1 text-xs text-zinc-400">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-lg bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-900 hover:bg-white"
        >
          Retry
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({ title, body }: { title: string; body?: string }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-5 py-10 text-center">
      <p className="text-sm font-semibold text-zinc-200">{title}</p>
      {body ? <p className="mt-1 text-xs text-zinc-400">{body}</p> : null}
    </div>
  );
}

const CHIP_STYLES: Record<string, string> = {
  accepting: 'bg-emerald-950 text-emerald-300 border-emerald-800',
  judging: 'bg-amber-950 text-amber-300 border-amber-800',
  closed: 'bg-zinc-800 text-zinc-300 border-zinc-700',
  right: 'bg-emerald-950 text-emerald-300 border-emerald-800',
  wrong: 'bg-red-950 text-red-300 border-red-800',
  waiting: 'bg-zinc-800 text-zinc-300 border-zinc-700',
  won: 'bg-emerald-950 text-emerald-300 border-emerald-800',
  lost: 'bg-red-950 text-red-300 border-red-800',
  pending: 'bg-zinc-800 text-zinc-300 border-zinc-700',
};

export function StatusChip({ status }: { status: string }) {
  const style = CHIP_STYLES[status.toLowerCase()] ?? CHIP_STYLES.waiting;
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize ${style}`}>
      {status}
    </span>
  );
}

export function AccuracyBar({ value }: { value: number | null }) {
  if (value === null) {
    return <span className="text-xs text-zinc-500">No judged statements yet</span>;
  }
  const pct = Math.round(value * 100);
  return (
    <span className="inline-flex items-center gap-2">
      <span className="inline-block h-2 w-20 overflow-hidden rounded-full bg-zinc-800">
        <span className="block h-full rounded-full bg-emerald-400" style={{ width: `${pct}%` }} />
      </span>
      <span className="text-xs font-semibold text-zinc-200">{pct}%</span>
    </span>
  );
}
