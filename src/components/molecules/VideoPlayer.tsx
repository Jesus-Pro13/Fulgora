import { useState } from 'react';
import type { LevelVideo } from '../../types/curriculum';
import Icon from '../atoms/Icon';

//Viewers that block third-party iframes (the published demo) build with VITE_EMBED_VIDEOS=false and get a link instead.
const EMBED = import.meta.env.VITE_EMBED_VIDEOS !== 'false';

//16:9 player for one of the professor's videos: a poster with a play button that loads the YouTube embed on click.
export default function VideoPlayer({ video }: { video: LevelVideo }) {
  const [playing, setPlaying] = useState(false);
  const watchUrl = `https://www.youtube.com/watch?v=${video.youtubeId}`;

  return (
    <>
      <div className="overflow-hidden rounded-3xl border-2 border-ink-300 bg-menu shadow-[0_6px_0_var(--color-ink-300)]">
        <div className="relative aspect-video w-full">
          {EMBED && playing ? (
            <iframe
              className="absolute inset-0 size-full"
              src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : EMBED ? (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="group absolute inset-0 grid place-items-center focus-visible:outline-3 focus-visible:outline-offset-[-6px] focus-visible:outline-brand-300"
              aria-label={`Reproducir el video: ${video.title}`}
            >
              <img
                src={`https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`}
                alt=""
                onError={(e) => (e.currentTarget.style.display = 'none')}
                className="absolute inset-0 size-full object-cover opacity-80 transition group-hover:opacity-100"
              />
              <span className="relative grid size-20 place-items-center rounded-full bg-brand-500 text-white shadow-[0_5px_0_var(--color-brand-edge)] transition group-hover:scale-105">
                <Icon name="play" className="size-9 translate-x-0.5" />
              </span>
            </button>
          ) : (
            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_30%_20%,var(--color-brand-500),var(--color-menu)_70%)] p-6 text-center text-white focus-visible:outline-3 focus-visible:outline-offset-[-6px] focus-visible:outline-brand-300"
            >
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-white text-brand-600 shadow-[0_5px_0_rgba(0,0,0,0.25)] transition group-hover:scale-105 sm:size-20">
                <Icon name="play" className="size-7 translate-x-0.5 sm:size-9" />
              </span>
              <span className="text-base font-extrabold sm:text-lg">Ver el video en YouTube</span>
              <span className="max-w-md text-xs text-white/80 sm:text-sm">Este visor no permite reproducir videos dentro de la página, así que se abre en una pestaña nueva.</span>
            </a>
          )}
        </div>
      </div>

      <p className="mt-3 text-sm text-ink-600">
        {video.source} ·{' '}
        <a href={watchUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 underline underline-offset-2">
          Abrir en YouTube
        </a>
      </p>
    </>
  );
}
