import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, Star as StarIcon, Trash2, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { cn } from '@/lib/utils';
import { useDeletePhoto, useGallery, useUpdatePhoto, useUploadPhoto } from '@/hooks/use-club';
import { useToast } from '@/hooks/use-toast';
import { Field, inputClass } from '@/components/brand';
import { GALLERY_CATEGORIES } from '@/types';
import { AdminError, ConfirmButton, Empty, Panel, RowsSkeleton } from './shared';

const LABELS: Record<string, string> = { cultural_days: 'Cultural Days', workshops: 'Workshops', art_stage: 'Art & Stage', community: 'Community' };

const schema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(90),
  caption: z.string().trim().max(300),
  category: z.enum(GALLERY_CATEGORIES as [string, ...string[]]),
  event_date: z.string(),
  featured: z.boolean(),
});
type V = z.infer<typeof schema>;

export function GalleryManager() {
  const { toast } = useToast();
  const gallery = useGallery();
  const upload = useUploadPhoto();
  const update = useUpdatePhoto();
  const del = useDeletePhoto();
  // Bundled club photos ship with the site and can't be edited here.
  const uploaded = gallery.data?.filter((g) => !g.bundled) ?? [];
  const bundledCount = (gallery.data?.length ?? 0) - uploaded.length;
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const form = useForm<V>({ resolver: zodResolver(schema), defaultValues: { title: '', caption: '', category: 'community', event_date: '', featured: false } });

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const onSubmit = form.handleSubmit((v) => {
    if (!file) {
      setFileError('Choose a photo to upload.');
      return;
    }
    upload.mutate(
      {
        file,
        meta: { title: v.title, caption: v.caption || null, category: v.category, event_date: v.event_date ? new Date(v.event_date).toISOString() : null, featured: v.featured },
      },
      {
        onSuccess: () => {
          toast({ title: 'Photo published to the gallery' });
          form.reset();
          setFile(null);
          if (inputRef.current) inputRef.current.value = '';
        },
        onError: (e) => toast({ title: 'Upload failed', description: (e as Error).message, variant: 'destructive' }),
      },
    );
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[24rem_1fr]">
      <Panel title="Upload a photo" subtitle="Goes to the club-gallery bucket and appears instantly.">
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <label
            htmlFor="photo-file"
            className={cn('relative flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed text-sm text-ink-muted transition-colors hover:border-gold', fileError ? 'border-crimson-hot' : 'border-gold/40')}
          >
            {preview ? <img src={preview} alt="Selected" className="absolute inset-0 h-full w-full object-cover" /> : (<><ImagePlus className="h-8 w-8 text-gold" /> Choose an image (max 10 MB)</>)}
            <input
              ref={inputRef}
              id="photo-file"
              type="file"
              accept="image/*"
              className="sr-only"
              data-testid="input-photo-file"
              onChange={(e) => {
                setFile(e.target.files?.[0] ?? null);
                setFileError(null);
              }}
            />
          </label>
          {fileError && <p role="alert" className="text-xs text-crimson-hot">{fileError}</p>}
          <Field label="Title" htmlFor="photo-title" error={form.formState.errors.title?.message}>
            <input id="photo-title" className={inputClass} data-testid="input-photo-title" {...form.register('title')} />
          </Field>
          <Field label="Caption" htmlFor="photo-caption" error={form.formState.errors.caption?.message}>
            <textarea id="photo-caption" rows={2} className={cn(inputClass, 'resize-none')} data-testid="input-photo-caption" {...form.register('caption')} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Category" htmlFor="photo-cat">
              <select id="photo-cat" className={inputClass} data-testid="select-photo-category" {...form.register('category')}>
                {GALLERY_CATEGORIES.map((c) => <option key={c} value={c}>{LABELS[c]}</option>)}
              </select>
            </Field>
            <Field label="Event date" htmlFor="photo-date">
              <input id="photo-date" type="date" className={inputClass} data-testid="input-photo-date" {...form.register('event_date')} />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-ink">
            <input type="checkbox" className="h-4 w-4 accent-[#7E0C1D]" data-testid="checkbox-photo-featured" {...form.register('featured')} /> Featured photo
          </label>
          <button type="submit" disabled={upload.isPending} className="flex items-center justify-center gap-2 rounded-full bg-crimson px-5 py-3 text-sm font-semibold text-ivory hover:bg-crimson-hot disabled:opacity-60" data-testid="button-photo-upload">
            <Upload className="h-4 w-4" /> {upload.isPending ? 'Uploading…' : 'Publish photo'}
          </button>
        </form>
      </Panel>

      <Panel title="Gallery" subtitle={`${uploaded.length} uploaded · ${bundledCount} club photos built into the site`}>
        {gallery.isLoading ? (
          <RowsSkeleton />
        ) : gallery.isError ? (
          <AdminError error={gallery.error} onRetry={() => gallery.refetch()} />
        ) : !uploaded.length ? (
          <Empty>No uploaded photos yet. The {bundledCount} built-in club photos are already on the public gallery.</Empty>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {uploaded.map((g) => (
              <li key={g.id} className="overflow-hidden rounded-2xl border border-gold/25 bg-ivory" data-testid={`row-photo-${g.id}`}>
                <img src={g.image_url} alt={g.title} className="aspect-[4/3] w-full object-cover" loading="lazy" />
                <div className="p-4">
                  <p className="font-display text-xl leading-tight text-ink">{g.title}</p>
                  <p className="mt-1 text-xs text-ink-muted">{LABELS[g.category] ?? g.category}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => update.mutate({ id: g.id, patch: { featured: !g.featured } }, { onError: (e) => toast({ title: 'Update failed', description: (e as Error).message, variant: 'destructive' }) })}
                      aria-pressed={g.featured}
                      data-testid={`button-feature-${g.id}`}
                      className={cn('inline-flex h-10 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold', g.featured ? 'border-gold bg-gold text-ink' : 'border-ink/15 text-ink-muted hover:border-gold')}
                    >
                      <StarIcon className="h-3.5 w-3.5" /> {g.featured ? 'Featured' : 'Feature'}
                    </button>
                    <ConfirmButton
                      label={`Delete ${g.title}`}
                      title="Delete this photo?"
                      description="The photo record and its stored file will be permanently removed."
                      testId={`button-delete-photo-${g.id}`}
                      onConfirm={() => del.mutate(g, { onSuccess: () => toast({ title: 'Photo deleted' }), onError: (e) => toast({ title: 'Delete failed', description: (e as Error).message, variant: 'destructive' }) })}
                    >
                      <Trash2 className="h-4 w-4" />
                    </ConfirmButton>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
