import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { StatusTag } from '@/shared/ui/StatusTag';
import '../../text';
import { AdminPage } from '../../common/AdminPage';
import { AdminTable } from '../../common/AdminTable';
import { OpenItem } from '../../common/OpenItem';
import { useMoment } from '../../common/useMoment';
import { NEW, useOpenItem } from '../../common/useOpenItem';
import { useStaff, useStaffMe } from '../api/staffQueries';
import { AccessForm, InviteForm } from '../components/StaffForm';
import type { StaffMember } from '../model/schemas';

export function StaffPage() {
  const { t } = useTranslation('admin');
  const moment = useMoment();
  const { openId, open, close, saved } = useOpenItem();
  const query = useStaff();
  const { data: me } = useStaffMe();
  const people = query.data?.items;
  const managers = people?.filter(({ role, status }) => role === 'manager' && status === 'active');
  const lastSeen = ({ id, status, lastSignedInAt }: StaffMember) => {
    if (status === 'disabled') return <StatusTag tone="danger">{t('staff.off')}</StatusTag>;
    if (id === me?.id) return t('staff.now');
    if (status === 'invited') return <StatusTag tone="light">{t('staff.waiting')}</StatusTag>;
    return lastSignedInAt ? moment(lastSignedInAt) : t('staff.never');
  };
  return (
    <AdminPage
      title={t('nav.staff')}
      intro={t('staff.intro')}
      actions={
        <Button data-open={NEW} onClick={() => open(NEW)}>
          {t('staff.invite')}
        </Button>
      }
      panel={
        <OpenItem
          openId={openId}
          items={people}
          idOf={({ id }) => id}
          title={(person) => person?.name ?? t('staff.invite')}
          onClose={close}
        >
          {(person) =>
            person ? (
              <AccessForm
                person={person}
                isLastManager={managers?.length === 1 && managers[0]?.id === person.id}
              />
            ) : (
              <InviteForm onDone={saved} />
            )
          }
        </OpenItem>
      }
    >
      <AdminTable
        caption={t('nav.staff')}
        query={query}
        rowKey={({ id }) => id}
        rowName={({ name }) => name}
        openId={openId}
        onOpen={open}
        empty={<EmptyState title={t('staff.none')} />}
        columns={[
          {
            key: 'name',
            header: t('column.name'),
            sortBy: ({ name }) => name,
            cell: ({ name }) => name,
          },
          { key: 'role', header: t('column.role'), cell: ({ role }) => t(`roles.${role}`) },
          { key: 'canUse', header: t('column.canUse'), cell: ({ role }) => t(`canUse.${role}`) },
          { key: 'seen', header: t('column.lastSignedIn'), cell: lastSeen },
        ]}
      />
    </AdminPage>
  );
}
