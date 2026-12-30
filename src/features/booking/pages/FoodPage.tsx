import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useFood } from '@/features/food';
import { useIsPhone } from '@/shared/lib/useMediaQuery';
import { ErrorState } from '@/shared/ui/ErrorState';
import { PageMeta, PageTitle } from '@/shared/ui/PageTitle';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { WordTabs } from '@/shared/ui/WordTabs';
import { useBookingBar } from '../components/flow/barContent';
import { useBookingFlow } from '../components/flow/bookingFlow';
import { refusedFood, useCurrentQuote } from '../components/flow/useCurrentQuote';
import { QuoteProblem } from '../components/pay/QuoteProblem';
import { FoodMenu, type MenuView } from '../components/food/FoodMenu';
import { foodReadyAt } from '../model/foodReady';
import { useBookingStore } from '../model/store';
import type { Pickup } from '../model/schemas';

const wholeMenu: MenuView = { tab: 'all', search: '' };

/** Step 3: food and drinks. Nobody has to buy any. */
export function FoodPage() {
  const { t } = useTranslation('booking');
  const navigate = useNavigate();
  const flow = useBookingFlow();
  const { showtime, draft } = flow;
  const isPhone = useIsPhone();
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
  const [view, setView] = useState<MenuView>(wholeMenu);

  useBookingBar({
    summary: draft.seatIds.join(', '),
    phoneSummary: t('bar.seatsAndItems', {
      seats: t('bar.seats', { count: draft.seatIds.length }),
      items: t('bar.items', { count }),
    }),
    quote: current.quote,
    busy: Boolean(current.quote) && !current.isCurrent && !current.error,
    label: t(count > 0 ? 'food.next' : 'food.skip'),
    phoneLabel: t(count > 0 ? 'food.nextShort' : 'food.skip'),
    dimmed: isBlocked,
    onPress: () => {
      // The whole menu again, so that the item that is in the way can be seen.
      if (isBlocked) setView(wholeMenu);
      else void navigate(`/book/${showtime.id}/payment`);
    },
  });

  const pickups: { value: Pickup; label: string }[] = [
    {
      value: 'before',
      label: t(isPhone ? 'food.beforeShort' : 'food.before', {
        time: foodReadyAt(showtime.startsAt),
      }),
    },
    { value: 'interval', label: t('food.interval') },
  ];

  return (
    <div className="side-padding flex flex-1 flex-col pt-5 pb-4 max-sm:pt-1 max-sm:pb-4">
      <PageMeta title={t('food.meta')} personal />
      <div className="flex flex-wrap items-center justify-between gap-x-8">
        <PageTitle className="text-[2.25rem] leading-none font-medium tracking-[-0.045em] max-sm:text-[1.75rem]">
          {t('food.title')}
        </PageTitle>
        <div className="flex items-center gap-x-5">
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
      </div>
      {current.error && !isRefused && (
        <div className="pt-3">
          <QuoteProblem error={current.error} onRetry={current.retry} />
        </div>
      )}
      {food.isError && !food.data ? (
        <ErrorState
          error={food.error}
          onRetry={() => void food.refetch()}
          retrying={food.isFetching}
        />
      ) : !food.data ? (
        <SkeletonGroup className="mt-14 grid gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(17rem,1fr))]">
          {Array.from({ length: 12 }, (_, index) => index).map((index) => (
            <Skeleton key={index} className="h-25" />
          ))}
        </SkeletonGroup>
      ) : items.length === 0 ? (
        <p className="m-auto max-w-[24em] text-center text-xl text-mist">{t('food.empty')}</p>
      ) : (
        <FoodMenu
          view={view}
          onView={setView}
          items={items}
          chosen={draft.food}
          problemOf={(item) =>
            refused[item.id] ?? (item.available ? undefined : t('food.gone', { item: item.name }))
          }
          onChange={(id, quantity) => setFood(showtime.id, id, quantity)}
        />
      )}
    </div>
  );
}
