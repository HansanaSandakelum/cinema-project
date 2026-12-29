import '../text';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { BigWordList } from '@/shared/ui/BigWordList';
import { ButtonLink } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { PageMeta, PageTitle } from '@/shared/ui/PageTitle';
import { usePageAction } from '@/shared/ui/pageAction';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { useOffers } from '../api/offerQueries';
import { OfferDetail } from '../components/OfferDetail';
import type { Offer } from '../model/schemas';

const frame =
  'side-padding flex flex-col gap-10 pt-6 pb-9 lg:min-h-[calc(max(100dvh,42.5rem)-var(--top))] lg:flex-row lg:items-center lg:gap-[5vw]';

export function OffersPage() {
  const { t } = useTranslation(['offers', 'common']);
  const { data: offers, error, refetch, isFetching } = useOffers();
  usePageAction({ label: t('common:bookMovies'), to: '/movies' });
  return (
    <div className={frame}>
      <PageMeta title={t('meta')} description={t('description')} />
      <PageTitle className="sr-only">{t('title')}</PageTitle>
      {offers ? (
        <OfferList offers={offers} />
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} />
      ) : (
        <SkeletonGroup className="flex w-full flex-col gap-4">
          {[70, 52, 64, 58, 72, 60].map((width) => (
            <Skeleton key={width} className="h-[calc(var(--text-title)*0.85)] max-w-[56vw]" />
          ))}
        </SkeletonGroup>
      )}
    </div>
  );
}

function OfferList({ offers }: { offers: Offer[] }) {
  const { t } = useTranslation('offers');
  const [params, setParams] = useSearchParams();
  const offer = offers.find(({ id }) => id === params.get('offer')) ?? offers[0];
  if (!offer) {
    return (
      <EmptyState
        title={t('none')}
        text={t('noneText')}
        action={
          <ButtonLink to="/movies" size="large">
            {t('movies')}
          </ButtonLink>
        }
      />
    );
  }
  return (
    <>
      <div className="min-w-0 lg:flex-[1_1_56%]">
        <BigWordList
          label={t('meta')}
          options={offers.map(({ id, title }) => ({ value: id, label: title }))}
          value={offer.id}
          onChange={(id) => setParams({ offer: id }, { replace: true, preventScrollReset: true })}
          selectOnHover
        />
      </div>
      <div className="min-h-52 min-w-0 lg:flex-[1_1_34%]">
        <OfferDetail offer={offer} />
      </div>
    </>
  );
}
