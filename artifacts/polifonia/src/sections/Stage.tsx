import { motion, useReducedMotion } from 'framer-motion';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useRef, useState } from 'react';
import { asset } from '@/lib/supabase';
import { useI18n } from '@/i18n/I18nProvider';
import { SectionHeading, Star } from '@/components/brand';

export function Stage() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);

  function toggle() {
    const v = ref.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  }

  return (
    <section id="stage" className="dark relative overflow-hidden bg-nocturne pb-28 pt-8 text-ivory">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeading eyebrow={t.stage.eyebrow} title={t.stage.title} intro={t.stage.body} tone="dark" />
        </div>
        <motion.figure
          initial={reduce ? false : { opacity: 0, y: 40, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="relative lg:col-span-8"
        >
          <div className="absolute -inset-3 rounded-[2.25rem] border border-gold/30" aria-hidden />
          <div className="group relative overflow-hidden rounded-[1.75rem] bg-ink shadow-2xl">
            <video
              ref={ref}
              src={asset('stage.mp4')}
              poster={asset('stage-poster.jpg')}
              playsInline
              preload="metadata"
              muted={muted}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => setPlaying(false)}
              onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
              className="aspect-video w-full object-cover"
              aria-label={t.stage.caption}
              data-testid="video-stage"
            />
            {!playing && <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-nocturne/80 to-transparent" />}
            <button
              type="button"
              onClick={toggle}
              aria-label={playing ? 'Pause' : 'Play'}
              data-testid="button-video-toggle"
              className={`absolute left-1/2 top-1/2 grid h-24 w-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gold text-ink shadow-2xl transition-all hover:scale-105 ${playing ? 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100' : 'opacity-100'}`}
            >
              {playing ? <Pause className="h-8 w-8" /> : <Play className="ms-1 h-8 w-8" />}
            </button>
            <div className="absolute inset-x-0 bottom-0 flex items-center gap-4 px-5 py-4">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-ivory/20" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label="Video progress">
                <div className="h-full origin-left bg-gold rtl:origin-right" style={{ transform: `scaleX(${progress})` }} />
              </div>
              <button type="button" onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Unmute' : 'Mute'} data-testid="button-video-mute" className="grid h-10 w-10 place-items-center rounded-full border border-gold/40 bg-nocturne/60 hover:bg-gold hover:text-ink">
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <figcaption className="mt-5 flex items-center gap-2 text-sm text-ivory/60">
            <Star className="h-3 w-3 text-gold" /> {t.stage.caption}
          </figcaption>
        </motion.figure>
      </div>
    </section>
  );
}
