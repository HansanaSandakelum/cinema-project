import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog } from '@/shared/ui/Dialog';
import { PlayIcon } from '@/shared/ui/icons';
import { trailerEmbedUrl } from '../../model/trailer';

const look =
  'motion-pop motion-press flex size-19 items-center justify-center rounded-full bg-text/20 text-text backdrop-blur-lg hover:bg-text/35 sm:size-23';

interface TrailerButtonProps {
  title: string;
  url: string;
  className: string;
}

/** Nothing is asked from the video site until somebody presses play. */
export function TrailerButton({ title, url, className }: TrailerButtonProps) {
  const { t } = useTranslation('movies');
  const [open, setOpen] = useState(false);
  const embed = trailerEmbedUrl(url);
  return (
    <div className={className}>
      {embed ? (
        <button
          type="button"
          aria-label={t('movie.play')}
          className={look}
          onClick={() => setOpen(true)}
        >
          <PlayIcon width={28} height={28} />
        </button>
      ) : (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          aria-label={t('movie.watchElsewhere')}
          className={look}
        >
          <PlayIcon width={28} height={28} />
        </a>
      )}
      <Dialog open={open} onOpenChange={setOpen} title={t('movie.trailer', { title })} wide>
        {embed && (
          <iframe
            src={embed}
            title={t('movie.trailer', { title })}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            className="aspect-video w-full bg-page"
          />
        )}
      </Dialog>
    </div>
  );
}
