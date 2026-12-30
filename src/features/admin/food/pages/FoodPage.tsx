import { useTranslation } from 'react-i18next';
import { formatMoney } from '@/shared/lib/money';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { StatusTag } from '@/shared/ui/StatusTag';
import '../../text';
import { AdminPage } from '../../common/AdminPage';
import { AdminTable } from '../../common/AdminTable';
import { OpenItem } from '../../common/OpenItem';
import { NEW, useOpenItem } from '../../common/useOpenItem';
import { useAdminFood } from '../api/adminFoodQueries';
import { FoodForm } from '../components/FoodForm';
import { foodState, foodTone } from '../model/foodForm';

export function FoodPage() {
  const { t } = useTranslation('admin');
  const { openId, open, close, saved } = useOpenItem();
  const query = useAdminFood();
  return (
    <AdminPage
      title={t('nav.food')}
      intro={t('food.intro')}
      actions={
        <Button data-open={NEW} onClick={() => open(NEW)}>
          {t('food.add')}
        </Button>
      }
      panel={
        <OpenItem
          openId={openId}
          items={query.data?.items}
          idOf={({ id }) => id}
          title={(item) => item?.name ?? t('food.add')}
          onClose={close}
        >
          {(item) => <FoodForm item={item} onAdded={saved} />}
        </OpenItem>
      }
    >
      <AdminTable
        caption={t('nav.food')}
        query={query}
        rowKey={({ id }) => id}
        rowName={({ name }) => name}
        openId={openId}
        onOpen={open}
        empty={<EmptyState title={t('food.none')} text={t('food.noneText')} />}
        columns={[
          {
            key: 'item',
            header: t('column.item'),
            sortBy: ({ name }) => name,
            cell: ({ name }) => name,
          },
          {
            key: 'soldAt',
            header: t('column.soldAt'),
            cell: ({ soldAt }) => t(`food.soldAt_${soldAt}`),
          },
          {
            key: 'price',
            header: t('column.price'),
            align: 'right',
            sortBy: ({ price }) => price.amount,
            cell: ({ price }) => <span className="whitespace-nowrap">{formatMoney(price)}</span>,
          },
          {
            key: 'stock',
            header: t('column.stock'),
            align: 'right',
            sortBy: ({ stock }) => stock ?? Infinity,
            cell: ({ stock }) => stock ?? t('food.noLimit'),
          },
          {
            key: 'status',
            header: t('column.status'),
            cell: (item) => {
              const state = foodState(item);
              return <StatusTag tone={foodTone[state]}>{t(`food.state_${state}`)}</StatusTag>;
            },
          },
        ]}
      />
    </AdminPage>
  );
}
