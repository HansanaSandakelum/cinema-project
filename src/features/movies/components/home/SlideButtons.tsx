import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/lib/cx';
import { BackIcon, PauseIcon, PlayIcon } from '@/shared/ui/icons';

const round =
  'motion-press flex size-11 items-center justify-center rounded-full bg-text/12 hover:bg-seat';

interface SlideButtonsProps {
  playing: boolean;
  onPlaying: (playing: boolean) => void;
  onMove: (step: 1 | -1) => void;
}

/** Back, pause and on, for the showings that change by themselves. */
export function SlideButtons({ playing, onPlaying, onMove }: SlideButtonsProps) {
  const { t } = useTranslation('movies');
  return (
    <div data-hold className="flex gap-2">
      <button
        type="button"
        aria-label={t('slides.previous')}
        onClick={() => onMove(-1)}
        className={round}
      >
        <BackIcon />
      </button>
      <button
        type="button"
        aria-label={t(playing ? 'slides.pause' : 'slides.play')}
        onClick={() => onPlaying(!playing)}
        className={cx(round, 'motion-only')}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>
      <button
        type="button"
        aria-label={t('slides.next')}
        onClick={() => onMove(1)}
        className={round}
      >
        <BackIcon className="rotate-180" />
      </button>
    </div>
  );
}
