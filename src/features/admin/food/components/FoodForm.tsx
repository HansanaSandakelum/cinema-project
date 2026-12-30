import { useTranslation } from 'react-i18next';
import { foodCategorySchema } from '@/features/food';
import { useAppForm } from '@/shared/lib/useAppForm';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Field, TextArea } from '@/shared/ui/Field';
import { useMessages } from '@/shared/ui/messages';
import { Select } from '@/shared/ui/Select';
import { EditForm } from '../../common/EditForm';
import { changesOnly } from '../../common/inputs';
import { useAddFood, useUpdateFood } from '../api/adminFoodQueries';
import { foodFormSchema, foodValues, isOnSale, soldAtOptions } from '../model/foodForm';
import type { AdminFood } from '../model/schemas';

interface FoodFormProps {
  /** Missing for a new item. */
  item: AdminFood | undefined;
  onAdded: (id: string) => void;
}

export function FoodForm({ item, onAdded }: FoodFormProps) {
  const { t } = useTranslation('admin');
  const { toast } = useMessages();
  const add = useAddFood();
  const update = useUpdateFood();
  const form = useAppForm(
    foodFormSchema,
    foodValues(item),
    async (values) => {
      if (item) {
        const before = { ...item, onSale: isOnSale(item) };
        await update.mutateAsync({ id: item.id, changes: changesOnly(before, values) });
      } else {
        const added = await add.mutateAsync(values);
        onAdded(added.id);
      }
      toast(t('food.saved', { name: values.name }));
    },
    { fixes: t('fix.food', { returnObjects: true }), staysOpen: true },
  );
  return (
    <EditForm
      label={t(item ? 'food.edit' : 'food.add')}
      form={form}
      save={t(item ? 'food.save' : 'food.add')}
    >
      <Field boxed label={t('food.name')} autoComplete="off" {...form.field('name')} />
      <TextArea boxed label={t('food.description')} {...form.field('description')} />
      <Select
        boxed
        label={t('food.category')}
        options={foodCategorySchema.options.map((value) => ({
          value,
          label: t(`food.category_${value}`),
        }))}
        {...form.field('category')}
      />
      <div className="grid grid-cols-2 items-start gap-3">
        <Field
          boxed
          label={t('food.price')}
          inputMode="decimal"
          autoComplete="off"
          {...form.field('price')}
        />
        <Field
          boxed
          label={t('food.stock')}
          hint={t('food.stockHint')}
          inputMode="numeric"
          autoComplete="off"
          {...form.field('stock')}
        />
      </div>
      <Select
        boxed
        label={t('column.soldAt')}
        options={soldAtOptions.map((value) => ({ value, label: t(`food.soldAt_${value}`) }))}
        {...form.field('soldAt')}
      />
      <Checkbox label={t('food.onSale')} {...form.field('onSale')} />
    </EditForm>
  );
}
