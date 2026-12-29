import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/lib/cx';
import { formatDayMonth } from '@/shared/lib/dates';
import { Button, ButtonLink } from '@/shared/ui/Button';
import type { CatalogueItem } from '../../model/catalogue';
import type { Reminder } from '../useReminder';

interface BuyPanelProps {
  item: CatalogueItem;
  open: boolean;
  reminder: Reminder;
  to: string;
  /** The link to the movie page was followed. */
  onOpen: () => void;
}

/** One button over the poster. The movie page then has the days and times. */
export function BuyPanel({ item, open, reminder, to, onOpen }: BuyPanelProps) {
  const { t } = useTranslation('movies');
  const { movie, days } = item;
  const onSale = days.some(({ showings }) =>
    showings.some(({ availability }) => availability !== 'sold_out'),
  );
  return (
    <div
      className={cx(
        'pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-page/95 via-page/70 to-page/0 px-4 pt-24 pb-4 ease-out-soft',
        'transition-[transform,opacity,visibility] duration-500',
        open ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-6 opacity-0',
      )}
    >
      {movie.status === 'coming_soon' ? (
        <>
          <p className="mb-2.5 text-[0.9375rem]">
            {t('inHall', { date: formatDayMonth(movie.releaseDate) })}
          </p>
          <Button
            className="pointer-events-auto w-full"
            aria-disabled={reminder.isSet(movie) || undefined}
            onClick={() => reminder.ask(movie)}
          >
            {reminder.label(movie)}
          </Button>
        </>
      ) : (
        <ButtonLink
          to={to}
          viewTransition
          onClick={onOpen}
          look={onSale ? 'primary' : 'second'}
          className="pointer-events-auto w-full"
        >
          {t(onSale ? 'list.buy' : 'list.movieDetails')}
        </ButtonLink>
      )}
    </div>
  );
}
