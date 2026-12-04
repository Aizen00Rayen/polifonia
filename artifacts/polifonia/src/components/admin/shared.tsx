import * as AlertDialog from '@radix-ui/react-alert-dialog';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function Panel({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-[1.75rem] border border-gold/30 bg-silk p-5 shadow-sm sm:p-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-3xl text-ink">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function AdminError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-2xl border border-crimson/20 bg-crimson/5 p-5 text-sm">
      <p className="flex items-center gap-2 font-semibold text-crimson"><AlertTriangle className="h-4 w-4" /> Could not load data</p>
      <p className="text-ink-muted">{(error as Error)?.message ?? 'Unknown error'}</p>
      <button type="button" onClick={onRetry} className="inline-flex items-center gap-2 rounded-full border border-crimson/30 px-4 py-2 font-semibold text-crimson hover:bg-crimson hover:text-ivory" data-testid="button-admin-retry">
        <RotateCcw className="h-4 w-4" /> Retry
      </button>
    </div>
  );
}

export function RowsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-2xl bg-cream" />
      ))}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-gold/40 px-5 py-10 text-center font-display text-xl italic text-ink-muted">{children}</p>;
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn('inline-flex items-center rounded-full px-3 py-1 text-xs font-bold', status === 'Accepted' ? 'bg-crimson text-ivory' : 'bg-gold-soft text-ink')} data-testid={`status-${status.toLowerCase()}`}>
      {status}
    </span>
  );
}

export function ConfirmButton({
  label,
  title,
  description,
  onConfirm,
  children,
  testId,
  className,
}: {
  label: string;
  title: string;
  description: string;
  onConfirm: () => void;
  children: ReactNode;
  testId?: string;
  className?: string;
}) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>
        <button type="button" aria-label={label} data-testid={testId} className={cn('inline-flex h-10 items-center justify-center gap-2 rounded-full border border-crimson/25 px-3 text-sm font-semibold text-crimson transition-colors hover:bg-crimson hover:text-ivory', className)}>
          {children}
        </button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-[120] bg-nocturne/60 backdrop-blur-sm" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 z-[121] w-[min(92vw,26rem)] -translate-x-1/2 -translate-y-1/2 rounded-[1.5rem] border border-gold/40 bg-ivory p-7 shadow-2xl">
          <AlertDialog.Title className="font-display text-2xl text-ink">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm text-ink-muted">{description}</AlertDialog.Description>
          <div className="mt-6 flex justify-end gap-3">
            <AlertDialog.Cancel className="rounded-full px-5 py-2.5 text-sm font-semibold text-ink-muted hover:text-ink" data-testid="button-confirm-cancel">Cancel</AlertDialog.Cancel>
            <AlertDialog.Action onClick={onConfirm} className="rounded-full bg-crimson px-5 py-2.5 text-sm font-semibold text-ivory hover:bg-crimson-hot" data-testid="button-confirm-ok">
              Delete
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
