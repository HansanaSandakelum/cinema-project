import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatDayMonth } from '@/shared/lib/dates';
import { formatMobile } from '@/shared/lib/phone';
import { EmptyState } from '@/shared/ui/EmptyState';
import { Field } from '@/shared/ui/Field';
import '../../text';
import { AdminPage } from '../../common/AdminPage';
import { AdminTable } from '../../common/AdminTable';
import { useLater } from '../../common/useLater';
import { useOpenItem } from '../../common/useOpenItem';
import { useMembers } from '../api/adminMemberQueries';
import { MemberPanel } from '../components/MemberPanel';

export function MembersPage() {
  const { t } = useTranslation('admin');
  const { openId, open, close } = useOpenItem();
  // Names and numbers are personal, so the search stays out of the address.
  const [text, setText] = useState('');
  const [page, setPage] = useState(1);
  const query = useMembers(useLater(text.trim()), page);
  return (
    <AdminPage
      title={t('nav.members')}
      intro={t('members.intro')}
      panel={openId && <MemberPanel key={openId} id={openId} onClose={close} />}
    >
      <form
        role="search"
        aria-label={t('members.search')}
        onSubmit={(event) => event.preventDefault()}
        className="mb-6 max-w-100"
      >
        <Field
          boxed
          type="search"
          label={t('members.find')}
          autoComplete="off"
          value={text}
          onChange={({ target }) => {
            setText(target.value);
            setPage(1);
          }}
        />
      </form>
      <AdminTable
        caption={t('nav.members')}
        query={query}
        rowKey={({ id }) => id}
        rowName={({ name, mobile }) => name || formatMobile(mobile)}
        openId={openId}
        onOpen={open}
        openWord={t('open')}
        paging={query.data && { ...query.data, onPage: setPage }}
        empty={<EmptyState title={t('members.none')} text={t('members.noneText')} />}
        columns={[
          {
            key: 'member',
            header: t('column.member'),
            cell: ({ name, mobile }) => name || formatMobile(mobile),
          },
          { key: 'card', header: t('column.card'), cell: ({ cardNumber }) => cardNumber },
          {
            key: 'joined',
            header: t('column.joined'),
            cell: ({ joinedAt }) => `${formatDayMonth(joinedAt)} ${joinedAt.slice(0, 4)}`,
          },
          {
            key: 'visits',
            header: t('column.visits'),
            align: 'right',
            cell: ({ visits }) => visits,
          },
          {
            key: 'points',
            header: t('column.points'),
            align: 'right',
            cell: ({ points }) => points.toLocaleString('en-LK'),
          },
        ]}
      />
    </AdminPage>
  );
}
