import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppForm } from '@/shared/lib/useAppForm';
import { Field } from '@/shared/ui/Field';
import { useMessages } from '@/shared/ui/messages';
import { Select } from '@/shared/ui/Select';
import { ConfirmDialog } from '../../common/ConfirmDialog';
import { EditForm } from '../../common/EditForm';
import { useChangePoints } from '../api/adminMemberQueries';
import { directionSchema, pointsFormSchema, signedChange } from '../model/pointsForm';
import type { AdminMemberDetail, PointsChange } from '../model/schemas';

/** Adds or takes away points. The reason is required, and the effect is shown before it happens. */
export function PointsForm({ member, onDone }: { member: AdminMemberDetail; onDone: () => void }) {
  const { t } = useTranslation('admin');
  const { toast } = useMessages();
  const change = useChangePoints();
  const [asked, setAsked] = useState<PointsChange>();
  const form = useAppForm(
    pointsFormSchema(member.points),
    { direction: 'add', change: '', reason: '' },
    (values) => {
      setAsked({ change: signedChange(values), reason: values.reason });
      return Promise.resolve();
    },
    { fixes: t('fix.points', { returnObjects: true }) },
  );
  const number = form.field('change');
  const after = member.points + (asked?.change ?? 0);
  const format = (value: number) => value.toLocaleString('en-LK');
  return (
    <>
      <EditForm label={t('members.points')} form={form} save={t('members.review')}>
        <div className="grid grid-cols-2 items-start gap-3">
          <Select
            boxed
            label={t('members.direction')}
            options={directionSchema.options.map((value) => ({
              value,
              label: t(`members.direction_${value}`),
            }))}
            {...form.field('direction')}
          />
          <Field
            boxed
            label={t('column.points')}
            inputMode="numeric"
            autoComplete="off"
            {...number}
            error={
              number.error === 'balance'
                ? t('members.tooMany', { points: format(member.points) })
                : number.error
            }
          />
        </div>
        <Field
          boxed
          label={t('members.reason')}
          hint={t('members.reasonHint')}
          autoComplete="off"
          {...form.field('reason')}
        />
      </EditForm>
      <ConfirmDialog
        open={asked !== undefined}
        onClose={() => setAsked(undefined)}
        title={t('members.points')}
        effect={t('members.effect', {
          name: member.name || member.mobile,
          from: format(member.points),
          to: format(after),
          reason: asked?.reason ?? '',
        })}
        action={t((asked?.change ?? 0) > 0 ? 'members.doAdd' : 'members.doTake', {
          count: Math.abs(asked?.change ?? 0),
        })}
        run={async () => {
          if (!asked) return;
          await change.mutateAsync({ id: member.id, input: asked });
          toast(t('members.changed', { points: format(after) }));
          onDone();
        }}
      />
    </>
  );
}
