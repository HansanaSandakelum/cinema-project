import { useTranslation } from 'react-i18next';
import { useMe } from '@/features/account';
import { PageMeta } from '@/shared/ui/PageTitle';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { PaymentForm } from '../components/pay/PaymentForm';

/** Step 4. Members find their details filled in. Guests can book without an account. */
export function PaymentPage() {
  const { t } = useTranslation('booking');
  const me = useMe();
  return (
    <>
      <PageMeta title={t('pay.meta')} personal />
      {me.isPending ? (
        <SkeletonGroup className="side-padding grid flex-1 gap-[8vw] py-10 lg:grid-cols-2">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </SkeletonGroup>
      ) : (
        <PaymentForm member={me.data ?? null} />
      )}
    </>
  );
}
