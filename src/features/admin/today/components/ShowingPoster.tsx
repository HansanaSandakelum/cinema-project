import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { formatTime } from '@/shared/lib/dates';
import { formatMoney } from '@/shared/lib/money';
import { Poster } from '@/shared/ui/Poster';
import type { AdminToday } from '../model/schemas';

interface ShowingPosterProps {
  showing: AdminToday['showings'][number];
  index: number;
  /** Where the showing can be changed. Missing for a role that cannot. */
  to: string | undefined;
}

/** One showing of today. Its poster has colour up to the share of seats that are sold. */
export function ShowingPoster({ showing, index, to }: ShowingPosterProps) {
  const { t } = useTranslation('admin');
  const { showtime, movie, sales } = showing;
  const { seatsSold, seatsTotal, startsAt, endsAt } = showtime;
  const share = Math.round((seatsSold / seatsTotal) * 100);
  const minutes = (new Date(endsAt).getTime() - new Date(startsAt).getTime()) / 60_000;
  const body = (
    <>
      <span className="text-2xl font-medium tracking-[-0.04em] whitespace-nowrap">
        {formatTime(startsAt)}
      </span>
      <span className="mb-2.5 text-[0.9375rem] text-soft">
        {t('today.ends', { time: formatTime(endsAt) })}
      </span>
      <span
        style={{ '--delay': `${index * 80}ms` } as CSSProperties}
        className="animate-rise motion-delay relative block h-90 overflow-hidden"
      >
        <Poster
          title={movie.title}
          src={movie.posterUrl}
          alt=""
          lit={false}
          eager
          className="h-full"
        />
        <span
          aria-hidden="true"
          style={{ clipPath: `inset(${100 - share}% 0 0 0)` }}
          className="absolute inset-0 transition-[clip-path] duration-700 ease-out-soft"
        >
          <Poster title="" src={movie.posterUrl} alt="" eager className="h-full" />
        </span>
        <span
          aria-hidden="true"
          style={{ bottom: `${share}%` }}
          className="absolute inset-x-0 h-0.5 bg-action"
        />
        <span
          style={share > 80 ? { top: '1.75rem' } : { bottom: `calc(${share}% + 0.5rem)` }}
          className="absolute left-3 text-3xl leading-none font-medium tracking-[-0.045em] tabular-nums [text-shadow:0_0_0.9rem_var(--color-page),0_0_0.3rem_var(--color-page)]"
        >
          {share}%
        </span>
      </span>
      <span className="mt-3 min-h-10 leading-tight font-semibold">{movie.title}</span>
      <span className="text-[0.9375rem] text-soft">
        {t('today.seats', { sold: seatsSold, total: seatsTotal })}
      </span>
      <span className="text-[0.9375rem]">{formatMoney(sales)}</span>
    </>
  );
  // A longer movie is wider, as on the home page.
  return (
    <li style={{ flexGrow: minutes }} className="flex min-w-29 basis-0">
      {to ? (
        <Link to={to} className="flex w-full flex-col transition-colors hover:text-action">
          {body}
        </Link>
      ) : (
        <div className="flex w-full flex-col">{body}</div>
      )}
    </li>
  );
}
