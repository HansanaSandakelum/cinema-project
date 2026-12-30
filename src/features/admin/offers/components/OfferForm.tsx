import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppForm } from '@/shared/lib/useAppForm';
import { Button } from '@/shared/ui/Button';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Field, TextArea } from '@/shared/ui/Field';
import { useMessages } from '@/shared/ui/messages';
import { ConfirmDialog } from '../../common/ConfirmDialog';
import { EditForm } from '../../common/EditForm';
import { changesOnly } from '../../common/inputs';
import { useAddOffer, useUpdateOffer } from '../api/adminOfferQueries';
import { offerFormSchema, offerValues, toOfferInput } from '../model/offerForm';
import type { AdminOffer } from '../model/schemas';

interface OfferFormProps {
  /** Missing for a new offer. */
  offer: AdminOffer | undefined;
  onAdded: (id: string) => void;
  onEnded: () => void;
}

export function OfferForm({ offer, onAdded, onEnded }: OfferFormProps) {
  const { t } = useTranslation('admin');
  const { toast } = useMessages();
  const add = useAddOffer();
  const update = useUpdateOffer();
  const [ending, setEnding] = useState(false);
  const form = useAppForm(
    offerFormSchema(offer),
    offerValues(offer),
    async (values) => {
      const input = toOfferInput(values, offer);
      if (offer) {
        await update.mutateAsync({ id: offer.id, changes: changesOnly(offer, input) });
      } else {
        const added = await add.mutateAsync(input);
        onAdded(added.id);
      }
      toast(t('offers.saved', { title: input.title }));
    },
    { fixes: t('fix.offer', { returnObjects: true }), staysOpen: true },
  );
  return (
    <>
      <EditForm
        label={t(offer ? 'offers.edit' : 'offers.add')}
        form={form}
        save={t(offer ? 'offers.save' : 'offers.add')}
        more={
          offer?.state === 'live' && (
            <Button look="second" onClick={() => setEnding(true)}>
              {t('offers.end')}
            </Button>
          )
        }
      >
        <Field boxed label={t('offers.title')} autoComplete="off" {...form.field('title')} />
        <Field
          boxed
          label={t('offers.value')}
          hint={t('offers.valueHint')}
          autoComplete="off"
          {...form.field('valueLabel')}
        />
        <TextArea boxed label={t('offers.description')} {...form.field('description')} />
        <Field
          boxed
          label={t('column.applies')}
          hint={t('offers.appliesHint')}
          autoComplete="off"
          {...form.field('howItApplies')}
        />
        <div className="grid grid-cols-2 items-start gap-3">
          <Field
            boxed
            type="date"
            label={t('offers.starts')}
            hint={t('offers.startsHint')}
            {...form.field('startsAt')}
          />
          <Field
            boxed
            type="date"
            label={t('offers.ends')}
            hint={t('offers.endsHint')}
            {...form.field('endsAt')}
          />
        </div>
        <Checkbox label={t('offers.members')} {...form.field('membersOnly')} />
      </EditForm>
      {offer && (
        <ConfirmDialog
          open={ending}
          onClose={() => setEnding(false)}
          title={t('offers.endTitle', { title: offer.title })}
          effect={t('offers.endEffect')}
          action={t('offers.end')}
          run={async () => {
            const endsAt = new Date().toISOString();
            await update.mutateAsync({ id: offer.id, changes: { endsAt } });
            toast(t('offers.ended', { title: offer.title }));
            onEnded();
          }}
        />
      )}
    </>
  );
}
