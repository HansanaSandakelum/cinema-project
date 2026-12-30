import { useTranslation } from 'react-i18next';
import { formatDayMonth, toCinemaDate } from '@/shared/lib/dates';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { StatusTag } from '@/shared/ui/StatusTag';
import '../../text';
import { AdminPage } from '../../common/AdminPage';
import { AdminTable } from '../../common/AdminTable';
import { OpenItem } from '../../common/OpenItem';
import { NEW, useOpenItem } from '../../common/useOpenItem';
import { useAdminOffers } from '../api/adminOfferQueries';
import { OfferForm } from '../components/OfferForm';
import type { AdminOffer } from '../model/schemas';

const tones = { live: 'neutral', scheduled: 'light', ended: 'danger' } as const;

export function OffersPage() {
  const { t } = useTranslation('admin');
  const { openId, open, close, saved } = useOpenItem();
  const query = useAdminOffers();
  const runs = ({ state, startsAt, endsAt }: AdminOffer) => {
    const date = (at: string) => formatDayMonth(toCinemaDate(at));
    if (state === 'scheduled' && startsAt) {
      return endsAt
        ? t('offers.between', { from: date(startsAt), to: date(endsAt) })
        : t('offers.from', { date: date(startsAt) });
    }
    return endsAt ? t('offers.until', { date: date(endsAt) }) : t('offers.noEnd');
  };
  return (
    <AdminPage
      title={t('nav.offers')}
      intro={t('offers.intro')}
      actions={
        <Button data-open={NEW} onClick={() => open(NEW)}>
          {t('offers.add')}
        </Button>
      }
      panel={
        <OpenItem
          openId={openId}
          items={query.data?.items}
          idOf={({ id }) => id}
          title={(offer) => offer?.title ?? t('offers.add')}
          onClose={close}
        >
          {(offer) => <OfferForm offer={offer} onAdded={saved} onEnded={() => saved()} />}
        </OpenItem>
      }
    >
      <AdminTable
        caption={t('nav.offers')}
        query={query}
        rowKey={({ id }) => id}
        rowName={({ title }) => title}
        openId={openId}
        onOpen={open}
        empty={<EmptyState title={t('offers.none')} text={t('offers.noneText')} />}
        columns={[
          {
            key: 'offer',
            header: t('column.offer'),
            sortBy: ({ title }) => title,
            cell: ({ title }) => title,
          },
          {
            key: 'applies',
            header: t('column.applies'),
            cell: ({ howItApplies }) => howItApplies,
          },
          { key: 'runs', header: t('column.runs'), cell: runs },
          {
            key: 'status',
            header: t('column.status'),
            cell: ({ state }) => (
              <StatusTag tone={tones[state]}>{t(`offers.state_${state}`)}</StatusTag>
            ),
          },
          {
            key: 'used',
            header: t('column.used'),
            align: 'right',
            sortBy: ({ timesUsed }) => timesUsed,
            cell: ({ timesUsed }) => timesUsed,
          },
        ]}
      />
    </AdminPage>
  );
}
