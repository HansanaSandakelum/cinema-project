import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/lib/cx';
import { secondsLeft } from '@/shared/lib/countdown';
import { formatTime } from '@/shared/lib/dates';
import { useNow } from '@/shared/lib/useNow';
import { Countdown } from '@/shared/ui/Countdown';

const COUNT_DOWN_FROM = 120;

interface HoldLineProps {
  until: string;
  onEnd: () => void;
  /** At the top of the order, on a wide screen. Otherwise it stays at the top of the page. */
  inPanel?: boolean;
}

/** How long the seats are held. In the last two minutes it counts down. */
export function HoldLine({ until, onEnd, inPanel = false }: HoldLineProps) {
  const { t } = useTranslation('booking');
  const isSoon = secondsLeft(until, useNow()) <= COUNT_DOWN_FROM;
  return (
    <div
      className={cx(
        'motion-fade flex min-h-10 items-center text-[0.9375rem] text-mist',
        inPanel
          ? 'bg-panel px-7'
          : 'sticky top-(--top) z-30 justify-center gap-1.5 bg-page/94 px-4 text-center backdrop-blur-[22px]',
      )}
    >
      {isSoon ? (
        <p className="text-highlight">
          {t('hold.soon')} <Countdown until={until} onEnd={onEnd} />
        </p>
      ) : (
        <p>{t('hold.until', { time: formatTime(until) })}</p>
      )}
    </div>
  );
}
