import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useFood } from '@/features/food';
import { ErrorState } from '@/shared/ui/ErrorState';
import { PageMeta, PageTitle } from '@/shared/ui/PageTitle';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { WordTabs } from '@/shared/ui/WordTabs';
import { useBookingBar } from '../components/flow/barContent';
import { useBookingFlow } from '../components/flow/bookingFlow';
import { refusedFood, useCurrentQuote } from '../components/flow/useCurrentQuote';
import { QuoteProblem } from '../components/pay/QuoteProblem';
import { FoodStrip } from '../components/food/FoodStrip';
import { foodReadyAt } from '../model/foodReady';
import { useBookingStore } from '../model/store';
import type { Pickup } from '../model/schemas';

const MOST_OF_EACH = 10;

/** Step 2: food and drinks. Nobody has to buy any. */
export function FoodPage() {
  const { t } = useTranslation('booking');
  const navigate = useNavigate();
  const flow = useBookingFlow();
  const { showtime, draft } = flow;
  const food = useFood();
  const current = useCurrentQuote(flow);
  const change = useBookingStore((store) => store.change);
  const setFood = useBookingStore((store) => store.setFood);

  const refused = refusedFood(current.error);
  const isRefused = Object.keys(refused).length > 0;
  const count = Object.values(draft.food).reduce((sum, quantity) => sum + quantity, 0);
  // A sold-out item that was already chosen stays visible, so that it can be taken off.
  const items = food.data?.filter(({ id, available }) => available || draft.food[id]) ?? [];
  const soldOut = items.filter(({ available }) => !available);
  const isBlocked = isRefused || soldOut.length > 0;

  useBookingBar({
    summary: draft.seatIds.join(', '),
    phoneSummary: t('bar.seatsAndItems', {
      seats: t('bar.seats', { count: draft.seatIds.length }),
      items: t('bar.items', { count }),
    }),
    total: current.quote?.total,
    label: t(count > 0 ? 'food.next' : 'food.skip'),
    phoneLabel: t(count > 0 ? 'food.nextShort' : 'food.skip'),
    dimmed: isBlocked,
    onPress: () => {
      if (!isBlocked) void navigate(`/book/${showtime.id}/payment`);
    },
  });

  const pickups: { value: Pickup; label: string }[] = [
    { value: 'before', label: t('food.before', { time: foodReadyAt(showtime.startsAt) }) },
    { value: 'interval', label: t('food.interval') },
  ];

  return (
    <div className="flex flex-1 flex-col px-3 pb-6 max-sm:px-0 max-sm:pb-2 sm:px-6">
      <PageMeta title={t('food.meta')} />
      <PageTitle className="sr-only">{t('food.title')}</PageTitle>
      <div className="flex flex-wrap items-center justify-center gap-x-7 px-4.5 py-1">
        <span aria-hidden="true" className="text-soft max-sm:hidden">
          {t('food.pickup')}
        </span>
        <WordTabs
          label={t('food.pickup')}
          options={pickups}
          value={draft.pickup}
          onChange={(pickup) => change(showtime.id, { pickup })}
          mark="colour"
        />
      </div>
      {current.error && !isRefused && (
        <div className="px-4.5 pb-3 text-center">
          <QuoteProblem error={current.error} onRetry={current.retry} />
        </div>
      )}
      {food.isError && !food.data ? (
        <div className="px-4.5">
          <ErrorState
            error={food.error}
            onRetry={() => void food.refetch()}
            retrying={food.isFetching}
          />
        </div>
      ) : !food.data ? (
        <SkeletonGroup className="mt-3 flex min-h-104 flex-1 gap-2.5 max-sm:flex-col max-sm:gap-1">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <Skeleton key={index} className="flex-1" />
          ))}
        </SkeletonGroup>
      ) : items.length === 0 ? (
        <p className="m-auto max-w-[24em] px-4.5 text-center text-xl text-mist">
          {t('food.empty')}
        </p>
      ) : (
        <ul className="mt-3 flex min-h-104 flex-1 gap-2.5 overflow-x-auto max-sm:flex-col max-sm:gap-1">
          {items.map((item, index) => (
            <FoodStrip
              key={item.id}
              item={item}
              index={index}
              quantity={draft.food[item.id] ?? 0}
              most={MOST_OF_EACH}
              problem={
                refused[item.id] ??
                (item.available ? undefined : t('food.gone', { item: item.name }))
              }
              onChange={(quantity) => setFood(showtime.id, item.id, quantity)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
