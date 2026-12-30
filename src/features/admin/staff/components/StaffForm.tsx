import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as z from 'zod';
import { useAppForm } from '@/shared/lib/useAppForm';
import { Button } from '@/shared/ui/Button';
import { Field } from '@/shared/ui/Field';
import { useMessages } from '@/shared/ui/messages';
import { Select } from '@/shared/ui/Select';
import { ConfirmDialog } from '../../common/ConfirmDialog';
import { EditForm } from '../../common/EditForm';
import { useInviteStaff, useUpdateStaff } from '../api/staffQueries';
import { invitationSchema, staffRoleSchema, type StaffMember } from '../model/schemas';

function useRoleOptions() {
  const { t } = useTranslation('admin');
  return staffRoleSchema.options.map((value) => ({
    value,
    label: t('staff.roleOption', { role: t(`roles.${value}`), parts: t(`canUse.${value}`) }),
  }));
}

export function InviteForm({ onDone }: { onDone: (id: string) => void }) {
  const { t } = useTranslation(['admin', 'common']);
  const { toast } = useMessages();
  const invite = useInviteStaff();
  const options = useRoleOptions();
  const form = useAppForm(
    invitationSchema.extend({
      name: z.string().trim().min(1),
      email: z.string().trim().pipe(z.email()),
    }),
    { name: '', email: '', role: 'box_office' },
    async (values) => {
      const person = await invite.mutateAsync(values);
      toast(t('staff.invited', { name: person.name }));
      onDone(person.id);
    },
    { fixes: t('fix.staff', { returnObjects: true }), staysOpen: true },
  );
  return (
    <EditForm label={t('staff.invite')} form={form} save={t('staff.send')}>
      <Field boxed label={t('column.name')} autoComplete="off" {...form.field('name')} />
      <Field
        boxed
        type="email"
        inputMode="email"
        label={t('common:form.email')}
        autoComplete="off"
        {...form.field('email')}
      />
      <Select boxed label={t('column.role')} options={options} {...form.field('role')} />
    </EditForm>
  );
}

interface AccessFormProps {
  person: StaffMember;
  /** Nobody could give access any more without this person. */
  isLastManager: boolean;
}

export function AccessForm({ person, isLastManager }: AccessFormProps) {
  const { t } = useTranslation('admin');
  const { toast } = useMessages();
  const update = useUpdateStaff();
  const options = useRoleOptions();
  const [closing, setClosing] = useState(false);
  const isOff = person.status === 'disabled';
  const form = useAppForm(
    z.object({ role: staffRoleSchema }),
    { role: person.role },
    async ({ role }) => {
      await update.mutateAsync({ id: person.id, changes: { role } });
      toast(t('staff.saved', { name: person.name }));
    },
    { staysOpen: true },
  );
  const turn = async (status: 'active' | 'disabled') => {
    await update.mutateAsync({ id: person.id, changes: { status } });
    toast(t(status === 'active' ? 'staff.turnedOn' : 'staff.turnedOff', { name: person.name }));
  };
  if (isLastManager) return <p>{t('staff.lastManager')}</p>;
  return (
    <>
      <EditForm
        label={t('staff.access')}
        form={form}
        save={t('staff.save')}
        more={
          <Button look="second" onClick={() => setClosing(true)}>
            {t(isOff ? 'staff.turnOn' : 'staff.turnOff')}
          </Button>
        }
      >
        <p className="break-all">{person.email}</p>
        <Select boxed label={t('column.role')} options={options} {...form.field('role')} />
      </EditForm>
      <ConfirmDialog
        open={closing}
        onClose={() => setClosing(false)}
        title={t(isOff ? 'staff.onTitle' : 'staff.offTitle', { name: person.name })}
        effect={t(isOff ? 'staff.onEffect' : 'staff.offEffect', {
          name: person.name,
          parts: t(`canUse.${person.role}`),
        })}
        action={t(isOff ? 'staff.turnOn' : 'staff.turnOff')}
        run={() => turn(isOff ? 'active' : 'disabled')}
      />
    </>
  );
}
