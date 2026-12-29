import { useTranslation } from 'react-i18next';
import * as z from 'zod';
import { mobileInputSchema } from '@/shared/lib/phone';
import { useAppForm } from '@/shared/lib/useAppForm';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { Field } from '@/shared/ui/Field';
import { FormFailure } from '@/shared/ui/FormFailure';
import { useMessages } from '@/shared/ui/messages';
import { useCreateReminder } from '../api/movieQueries';
import type { Movie } from '../model/schemas';

const formSchema = z.object({ mobile: mobileInputSchema });

export function ReminderDialog({ movie, onClose }: { movie: Movie; onClose: () => void }) {
  const { t } = useTranslation(['movies', 'common']);
  const { toast } = useMessages();
  const { mutateAsync } = useCreateReminder();
  const form = useAppForm(formSchema, { mobile: '' }, async ({ mobile }) => {
    await mutateAsync({ movieId: movie.id, mobile });
    toast(t('remind.done', { title: movie.title }));
    onClose();
  });
  return (
    <Dialog
      open
      onOpenChange={onClose}
      title={t('remind.title', { title: movie.title })}
      description={t('remind.text')}
    >
      <form noValidate onSubmit={(event) => void form.submit(event)}>
        <Field
          label={t('common:form.mobile')}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          {...form.field('mobile')}
        />
        <FormFailure error={form.failure} />
        <Button type="submit" size="large" className="mt-7" loading={form.isSending}>
          {t('remind.button')}
        </Button>
      </form>
    </Dialog>
  );
}
