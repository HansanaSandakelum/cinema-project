import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { formatSeconds, secondsLeft, spokenSecond } from '@/shared/lib/countdown';
import { useNow } from '@/shared/lib/useNow';

interface CountdownProps {
  /** ISO time from the server. */
  until: string;
  onEnd?: () => void;
}

export function Countdown({ until, onEnd }: CountdownProps) {
  const { t } = useTranslation();
  const left = secondsLeft(until, useNow());
  const mark = spokenSecond(left);
  const endedFor = useRef<string>(undefined);

  useEffect(() => {
    if (left > 0 || endedFor.current === until) return;
    endedFor.current = until;
    onEnd?.();
  }, [left, until, onEnd]);

  const spoken =
    mark === undefined
      ? ''
      : mark === 0
        ? t('countdown.ended')
        : mark >= 60
          ? t('countdown.minutes', { count: mark / 60 })
          : t('countdown.seconds', { count: mark });

  return (
    <span>
      <span aria-hidden="true" className="font-semibold tabular-nums">
        {formatSeconds(left)}
      </span>
      <span className="sr-only" aria-live="polite">
        {spoken}
      </span>
    </span>
  );
}
