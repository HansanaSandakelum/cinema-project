import '../text';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BigWordList } from '@/shared/ui/BigWordList';
import { ErrorState } from '@/shared/ui/ErrorState';
import { HomeSection } from '@/shared/ui/HomeSection';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { useOffers } from '../api/offerQueries';
import { OfferDetail } from './OfferDetail';

/** The offers on the home page. The choice is not in the address, which belongs to the showings. */
export function OffersSection() {
  const { t } = useTranslation('offers');
  const { data: offers, error, refetch, isFetching } = useOffers();
  const [picked, setPicked] = useState<string>();
  const offer = offers?.find(({ id }) => id === picked) ?? offers?.[0];
  if (offers && !offer) return null;
  return (
    <HomeSection quiet title={t('meta')} to="/offers" linkText={t('see')}>
      {offers && offer ? (
        <div className="motion-reveal flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-[5vw]">
          <div className="min-w-0 lg:flex-[1_1_56%]">
            <BigWordList
              label={t('meta')}
              options={offers.map(({ id, title }) => ({ value: id, label: title }))}
              value={offer.id}
              onChange={setPicked}
              selectOnHover
            />
          </div>
          <div className="min-h-56 min-w-0 lg:flex-[1_1_34%]">
            <OfferDetail offer={offer} />
          </div>
        </div>
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} />
      ) : (
        <SkeletonGroup>
          <Skeleton className="h-[50vh]" />
        </SkeletonGroup>
      )}
    </HomeSection>
  );
}
