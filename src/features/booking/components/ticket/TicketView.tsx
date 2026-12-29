import { QRCodeSVG } from 'qrcode.react';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { site } from '@/config/site';
import { mapsLink } from '@/features/visit';
import { formatDayMonth, formatTime, formatWeekday, toCinemaDate } from '@/shared/lib/dates';
import { formatMoney } from '@/shared/lib/money';
import { useNow } from '@/shared/lib/useNow';
import { saveFile } from '@/shared/lib/saveFile';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { buttonClass } from '@/shared/ui/buttonStyles';
import { useMessages } from '@/shared/ui/messages';
import { usePageAction } from '@/shared/ui/pageAction';
import { RisingTitle } from '@/shared/ui/RisingTitle';
import { toCalendarFile } from '../../model/calendar';
import { foodReadyAt } from '../../model/foodReady';
import type { Booking } from '../../model/schemas';
import { listOf } from '../../model/words';
import { TicketBackdrop } from './TicketBackdrop';
import { drawTicket } from './ticketPicture';

/** A paid ticket: when, where to sit, and the code for the door. */
export function TicketView({ booking, qrPayload }: { booking: Booking; qrPayload: string }) {
  const { t } = useTranslation('booking');
  const { toast } = useMessages();
  const now = useNow(60_000);
  const code = useRef<SVGSVGElement>(null);
  const { reference, showtime, movie, food, pickup, total, createdAt } = booking;
  const seatIds = booking.seats.map(({ id }) => id);

  const time = formatTime(showtime.startsAt);
  const date = toCinemaDate(showtime.startsAt);
  const when = t('seats.when', { date: `${formatWeekday(date)} ${formatDayMonth(date)}`, time });
  const seats = t('ticket.seats', { count: seatIds.length, seats: listOf(seatIds) });
  const isOver = Date.parse(showtime.endsAt) < now;
  const title = isOver ? t('ticket.past') : t('ticket.seeYou', { time: time.split(/\s/)[0] });
  const foodText =
    food.length === 0
      ? undefined
      : pickup === 'interval'
        ? t('ticket.foodInterval')
        : t('ticket.foodBefore', { time: foodReadyAt(showtime.startsAt) });

  const addToCalendar = () => {
    const file = toCalendarFile({
      id: reference,
      title: t('ticket.calendarTitle', { movie: movie.title, cinema: site.name }),
      description: [seats, reference, foodText].filter(Boolean).join('\n'),
      location: `${site.name}, ${site.address.street}, ${site.address.city}`,
      startsAt: showtime.startsAt,
      endsAt: showtime.endsAt,
      createdAt,
    });
    saveFile(`${reference}.ics`, new Blob([file], { type: 'text/calendar;charset=utf-8' }));
  };
  const download = async () => {
    try {
      if (!code.current) return;
      const picture = await drawTicket({
        title: movie.title,
        lines: [seats, when, reference, ...(foodText ? [foodText] : [])],
        mark: site.isTestSite ? t('ticket.test') : undefined,
        code: code.current,
      });
      saveFile(`ticket-${reference}.png`, picture);
    } catch {
      toast(t('ticket.downloadFailed'), 'danger');
    }
  };
  usePageAction(isOver ? null : { label: t('ticket.calendar'), onPress: addToCalendar });

  return (
    <section
      aria-label={t('ticket.meta')}
      className="relative isolate -mt-(--top) flex min-h-[max(100dvh,42.5rem)] flex-col justify-center overflow-clip px-4.5 pt-[calc(var(--top)+2.5rem)] pb-30 max-sm:items-center max-sm:text-center sm:pr-[6vw] sm:pb-37 sm:pl-[48vw]"
    >
      <TicketBackdrop posterUrl={movie.posterUrl} seats={seatIds.slice(0, 3).join(' ')} />
      <RisingTitle text={title} className="max-w-[5em] text-[clamp(3rem,7vw,9.375rem)]" />
      <div className="motion-seen mt-7 flex flex-wrap items-center gap-7 max-sm:flex-col">
        <div className="shrink-0 bg-white p-3">
          <QRCodeSVG
            ref={code}
            value={qrPayload}
            level="M"
            role="img"
            title={t('ticket.code', { reference })}
            className="size-42 max-sm:size-[min(70vw,16.5rem)]"
          />
        </div>
        <div className="leading-relaxed">
          <p className="flex items-center gap-3 text-section leading-tight font-semibold tracking-[-0.03em] max-sm:justify-center">
            {reference}
            {site.isTestSite && (
              <span className="rounded-md bg-highlight px-2 py-0.5 text-base tracking-normal text-ink">
                {t('ticket.test')}
              </span>
            )}
          </p>
          <p>{movie.title}</p>
          <p>{when}</p>
          <p className="font-semibold">{seats}</p>
          <p>{t('ticket.paid', { total: formatMoney(total) })}</p>
          {foodText && <p>{foodText}</p>}
        </div>
      </div>
      <p className="motion-seen mt-6 max-w-[28em]">{t('ticket.show')}</p>
      <p className="motion-seen mt-2 max-w-[28em] text-mist">{t('finalSale')}</p>
      <div className="motion-seen mt-5 flex flex-wrap gap-2.5 max-sm:justify-center">
        <Button look="second" onClick={() => void download()}>
          {t('ticket.download')}
        </Button>
        {mapsLink ? (
          <a href={mapsLink} className={buttonClass('second', 'normal')}>
            {t('ticket.directions')}
          </a>
        ) : (
          <ButtonLink to="/visit" look="second">
            {t('ticket.directions')}
          </ButtonLink>
        )}
      </div>
    </section>
  );
}
