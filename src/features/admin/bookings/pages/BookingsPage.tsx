import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { formatTime, toCinemaDate } from '@/shared/lib/dates';
import { formatMoney } from '@/shared/lib/money';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Field } from '@/shared/ui/Field';
import { Select } from '@/shared/ui/Select';
import { StatusTag } from '@/shared/ui/StatusTag';
import '../../text';
import { AdminPage } from '../../common/AdminPage';
import { AdminTable } from '../../common/AdminTable';
import { useLater } from '../../common/useLater';
import { useMoment } from '../../common/useMoment';
import { useOpenItem } from '../../common/useOpenItem';
import { useBookings } from '../api/adminBookingQueries';
import { BookingPanel } from '../components/BookingPanel';
import { ScanDialog } from '../components/ScanDialog';
import { bookingFilterSchema } from '../model/schemas';
import { statusOf, statusTone } from '../model/status';

const EVERY_DAY = 'all';

export function BookingsPage() {
  const { t } = useTranslation('admin');
  const { openId, params, open, close } = useOpenItem();
  const [, setParams] = useSearchParams();
  // A name or a number is personal, so it stays out of the address.
  const [text, setText] = useState('');
  const q = useLater(text.trim());

  const moment = useMoment();
  const today = toCinemaDate(new Date());
  const day = params.get('date') ?? today;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : undefined;
  const status = bookingFilterSchema.safeParse(params.get('status')).data;
  const page = Math.max(1, Number.parseInt(params.get('page') ?? '1', 10) || 1);
  const query = useBookings({ q, date, status, page });

  const change = (changes: Record<string, string>) =>
    setParams(
      (now) => {
        now.delete('page');
        for (const [name, value] of Object.entries(changes)) {
          if (value) now.set(name, value);
          else now.delete(name);
        }
        return now;
      },
      { replace: true, preventScrollReset: true },
    );
  const found = (reference: string) => {
    // One step, so that the dialog closes and the booking opens together.
    setParams((now) => {
      now.delete('scan');
      now.set('open', reference);
      return now;
    });
  };

  return (
    <AdminPage
      title={t('nav.bookings')}
      actions={<Button onClick={() => change({ scan: '1' })}>{t('scan.title')}</Button>}
      panel={openId && <BookingPanel key={openId} reference={openId} onClose={close} />}
    >
      <form
        role="search"
        aria-label={t('bookings.search')}
        onSubmit={(event) => event.preventDefault()}
        className="mb-6 grid max-w-205 gap-4 sm:grid-cols-3"
      >
        <Field
          boxed
          type="search"
          label={t('bookings.find')}
          autoComplete="off"
          value={text}
          onChange={({ target }) => {
            setText(target.value);
            if (page > 1) change({});
          }}
        />
        <Field
          boxed
          type="date"
          label={t('bookings.date')}
          value={date ?? ''}
          onChange={({ target }) => change({ date: target.value || EVERY_DAY })}
        />
        <Select
          boxed
          label={t('column.status')}
          value={status ?? ''}
          options={[
            { value: '', label: t('bookings.anyStatus') },
            ...bookingFilterSchema.options.map((value) => ({ value, label: t(`status.${value}`) })),
          ]}
          onChange={({ target }) => change({ status: target.value })}
        />
      </form>
      <AdminTable
        caption={t('nav.bookings')}
        query={query}
        rowKey={({ reference }) => reference}
        rowName={({ reference }) => reference}
        openId={openId}
        onOpen={open}
        openWord={t('open')}
        paging={
          query.data && {
            ...query.data,
            onPage: (next) => change({ page: String(next) }),
          }
        }
        empty={
          <EmptyState
            title={t('bookings.none')}
            text={t(date ? 'bookings.noneThatDay' : 'bookings.noneAtAll')}
            action={
              date && (
                <Button look="second" onClick={() => change({ date: EVERY_DAY })}>
                  {t('bookings.everyDay')}
                </Button>
              )
            }
          />
        }
        columns={[
          { key: 'reference', header: t('column.reference'), cell: ({ reference }) => reference },
          { key: 'name', header: t('column.name'), cell: ({ contact }) => contact.name },
          {
            key: 'showing',
            header: t('column.showing'),
            cell: ({ movie, showtime }) => (
              <>
                {movie.title}
                <br />
                {date ? formatTime(showtime.startsAt) : moment(showtime.startsAt)}
              </>
            ),
          },
          {
            key: 'seats',
            header: t('column.seats'),
            cell: ({ seats }) => seats.map(({ id }) => id).join(', '),
          },
          {
            key: 'paid',
            header: t('column.paid'),
            align: 'right',
            cell: ({ total }) => <span className="whitespace-nowrap">{formatMoney(total)}</span>,
          },
          {
            key: 'status',
            header: t('column.status'),
            cell: (booking) => {
              const value = statusOf(booking);
              return <StatusTag tone={statusTone[value]}>{t(`status.${value}`)}</StatusTag>;
            },
          },
        ]}
      />
      <ScanDialog open={params.has('scan')} onClose={() => change({ scan: '' })} onFound={found} />
    </AdminPage>
  );
}
