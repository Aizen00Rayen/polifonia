import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDeleteVoice, useVoices } from '@/hooks/use-club';
import { useToast } from '@/hooks/use-toast';
import { AdminError, ConfirmButton, Empty, Panel, RowsSkeleton } from './shared';

export function VoicesModeration() {
  const { toast } = useToast();
  const voices = useVoices();
  const del = useDeleteVoice();
  return (
    <Panel title="Voices wall" subtitle="Remove anything unkind, spam or off-topic.">
      {voices.isLoading ? (
        <RowsSkeleton />
      ) : voices.isError ? (
        <AdminError error={voices.error} onRetry={() => voices.refetch()} />
      ) : !voices.data?.length ? (
        <Empty>The wall is empty.</Empty>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {voices.data.map((v) => (
            <li key={v.id} className="flex items-start gap-4 rounded-2xl border border-gold/25 bg-ivory p-4" data-testid={`row-voice-${v.id}`}>
              <span className={cn('mt-1 h-3 w-3 shrink-0 rounded-full', v.ink_color === 'crimson' ? 'bg-crimson' : 'bg-gold')} />
              <div className="min-w-0 flex-1">
                <p className="text-ink" dir="auto">{v.message}</p>
                <p className="mt-2 text-xs text-ink-muted">
                  {v.author_name} · <span className="font-bold">{v.language_tag}</span> · {new Date(v.created_at).toLocaleString('en-GB')}
                </p>
              </div>
              <ConfirmButton label={`Delete voice by ${v.author_name}`} title="Remove this voice?" description="It disappears from the public wall immediately." testId={`button-delete-voice-${v.id}`} onConfirm={() => del.mutate(v.id, { onSuccess: () => toast({ title: 'Voice removed' }), onError: (e) => toast({ title: 'Delete failed', description: (e as Error).message, variant: 'destructive' }) })}>
                <Trash2 className="h-4 w-4" />
              </ConfirmButton>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
