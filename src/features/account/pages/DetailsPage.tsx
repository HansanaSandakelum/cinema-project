import { useTranslation } from 'react-i18next';
import { useSignOut } from '@/features/auth';
import { useErrorText } from '@/shared/i18n/useErrorText';
import { toCinemaDate } from '@/shared/lib/dates';
import { formatMobile } from '@/shared/lib/phone';
import { useAppForm } from '@/shared/lib/useAppForm';
import { Button } from '@/shared/ui/Button';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Field } from '@/shared/ui/Field';
import { FormFailure } from '@/shared/ui/FormFailure';
import { useMessages } from '@/shared/ui/messages';
import { useUpdateMe } from '../api/accountQueries';
import { useAccount } from '../components/accountContext';
import { detailsSchema, toUpdate } from '../model/detailsForm';

export function DetailsPage() {
  const { t } = useTranslation(['account', 'common']);
  const { member } = useAccount();
  const { toast } = useMessages();
  const { mutateAsync } = useUpdateMe();
  const form = useAppForm(
    detailsSchema(member),
    {
      name: member.name,
      email: member.email ?? '',
      birthday: member.birthday ?? '',
      notifyNewTickets: member.notifyNewTickets,
    },
    async (values) => {
      await mutateAsync(toUpdate(values));
      toast(t('details.saved'));
    },
  );
  return (
    <div className="my-auto max-w-140 py-6">
      {!member.name && (
        <p className="motion-seen mb-6 text-section leading-tight font-medium">
          {t('details.welcome')}
        </p>
      )}
      <form
        noValidate
        aria-label={t('details.form')}
        onSubmit={(event) => void form.submit(event)}
        className="motion-seen flex flex-col gap-6.5"
      >
        <Field label={t('common:form.name')} autoComplete="name" {...form.field('name')} />
        <div>
          <p className="text-soft">{t('common:form.mobile')}</p>
          <p className="py-2 text-[1.5625rem]">{formatMobile(member.mobile)}</p>
          <p className="text-[0.9375rem] text-soft">{t('details.mobileNote')}</p>
        </div>
        <Field
          label={t('common:form.email')}
          type="email"
          inputMode="email"
          autoComplete="email"
          {...form.field('email')}
        />
        <Field
          label={t('details.birthday')}
          hint={t('details.birthdayNote')}
          type="date"
          autoComplete="bday"
          min="1900-01-01"
          max={toCinemaDate(new Date())}
          {...form.field('birthday')}
        />
        <Checkbox label={t('details.notify')} {...form.field('notifyNewTickets')} />
        <FormFailure error={form.failure} />
        <div className="flex flex-wrap gap-2.5">
          <Button type="submit" size="large" loading={form.isSending}>
            {t('details.save')}
          </Button>
          <SignOutButton />
        </div>
      </form>
    </div>
  );
}

function SignOutButton() {
  const { t } = useTranslation('account');
  const { toast } = useMessages();
  const errorText = useErrorText();
  const { mutateAsync, isPending } = useSignOut();
  const leave = async () => {
    try {
      await mutateAsync();
      toast(t('details.signedOut'));
    } catch (error) {
      toast(errorText(error).message, 'danger');
    }
  };
  return (
    <Button look="second" size="large" onClick={() => void leave()} loading={isPending}>
      {t('details.signOut')}
    </Button>
  );
}
