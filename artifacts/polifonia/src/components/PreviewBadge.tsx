import { useState } from 'react';
import { Database } from 'lucide-react';
import { isPreviewMode } from '@/lib/supabase';
import { useI18n } from '@/i18n/I18nProvider';

export function PreviewBadge() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  if (!isPreviewMode) return null;
  return (
    <div className="fixed bottom-4 start-4 z-[80] max-w-[18rem]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        data-testid="button-preview-badge"
        className="flex items-center gap-2 rounded-full border border-gold/50 bg-ink/85 px-3 py-1.5 text-[0.7rem] font-semibold uppercase tracking-wider text-gold-soft shadow-lg backdrop-blur"
      >
        <Database className="h-3.5 w-3.5" /> {t.preview.badge}
      </button>
      {open && (
        <p className="mt-2 rounded-xl border border-gold/30 bg-ink/90 px-3 py-2 text-xs leading-relaxed text-ivory/85 shadow-lg" data-testid="text-preview-detail">
          {t.preview.detail}
        </p>
      )}
    </div>
  );
}
