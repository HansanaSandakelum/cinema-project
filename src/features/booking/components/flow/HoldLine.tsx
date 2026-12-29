import { useTranslation } from 'react-i18next';
import { secondsLeft } from '@/shared/lib/countdown';
import { formatTime } from '@/shared/lib/dates';
import { useNow } from '@/shared/lib/useNow';
import { Countdown } from '@/shared/ui/Countdown';

const COUNT_DOWN_FROM = 120;

/** How long the seats are held. In the last two minutes it counts down. */
export function HoldLine({ until, onEnd }: { until: string; onEnd: () => void }) {
  const { t } = useTranslation('booking');
  const isSoon = secondsLeft(until, useNow()) <= COUNT_DOWN_FROM;
  return (
    <div className="motion-fade sticky top-(--top) z-30 flex min-h-10 items-center justify-center gap-1.5 bg-page/94 px-4 text-center text-[0.9375rem] text-mist backdrop-blur-[22px]">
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
