import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { formatDayMonth, formatWeekday } from '@/shared/lib/dates';
import { Panel } from '@/shared/ui/Panel';
import { useMoment } from '../../common/useMoment';
import type { AdminArea } from '../../staff/model/access';
import type { Attention } from '../model/schemas';

interface Item {
  title: string;
  text: string;
  link: { area: AdminArea; to: string; word: string };
}

/** What somebody should look at. The link is left out for a role that cannot open it. */
export function AttentionList({
  items,
  can,
}: {
  items: readonly Attention[];
  can: (area: AdminArea) => boolean;
}) {
  const { t } = useTranslation('admin');
  const moment = useMoment();

  const describe = (item: Attention): Item => {
    switch (item.kind) {
      case 'refund_requests':
        return {
          title: t('attention.refunds', { count: item.count }),
          text: t('attention.refundsText', { moment: moment(item.oldestAt) }),
          link: {
            area: 'bookings',
            to: '/admin/bookings?status=refund_requested&date=all',
            word: t('attention.refundsLink'),
          },
        };
      case 'low_stock':
        return {
          title: t('attention.stock', { name: item.name }),
          text: t('attention.stockText', { count: item.stock }),
          link: {
            area: 'food',
            to: `/admin/food?open=${encodeURIComponent(item.foodId)}`,
            word: t('attention.stockLink'),
          },
        };
      case 'no_late_show':
        return {
          title: t('attention.late', { weekday: formatWeekday(item.date, 'long') }),
          text: t('attention.lateText', { date: formatDayMonth(item.date) }),
          link: {
            area: 'schedule',
            to: `/admin/schedule?open=new&day=${item.date}`,
            word: t('attention.lateLink'),
          },
        };
    }
  };

  return (
    <Panel aria-labelledby="attention" className="motion-seen w-full xl:w-80 xl:shrink-0">
      <h2 id="attention" className="mb-3 text-xl font-medium tracking-[-0.04em]">
        {t('attention.title')}
      </h2>
      {items.length === 0 && <p>{t('attention.none')}</p>}
      <ul>
        {items.map((item) => {
          const { title, text, link } = describe(item);
          return (
            <li key={title} className="border-t border-line-quiet py-3.5">
              <p className="font-bold">{title}</p>
              <p>{text}</p>
              {can(link.area) && (
                <Link
                  to={link.to}
                  className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-action"
                >
                  {link.word}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
