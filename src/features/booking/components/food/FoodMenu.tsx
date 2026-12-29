import { useTranslation } from 'react-i18next';
import { foodCategorySchema, type FoodCategory, type FoodItem } from '@/features/food';
import { Button } from '@/shared/ui/Button';
import { SearchIcon } from '@/shared/ui/icons';
import { WordTabs } from '@/shared/ui/WordTabs';
import { FoodCard } from './FoodCard';

export interface MenuView {
  tab: FoodCategory | 'all';
  search: string;
}

interface FoodMenuProps {
  view: MenuView;
  onView: (view: MenuView) => void;
  items: readonly FoodItem[];
  /** Food ID to quantity. */
  chosen: Readonly<Record<string, number>>;
  /** Why an item stops the booking, for example because it has just sold out. */
  problemOf: (item: FoodItem) => string | undefined;
  onChange: (id: string, quantity: number) => void;
}

/** The menu: a tab for each kind of food, a search, and a small card for each item. */
export function FoodMenu(props: FoodMenuProps) {
  const { view, onView, items, chosen, problemOf, onChange } = props;
  const { tab, search } = view;
  const { t } = useTranslation('booking');

  const kinds = foodCategorySchema.options.filter((kind) =>
    items.some(({ category }) => category === kind),
  );
  const words = search.trim().toLowerCase();
  // The kinds follow each other, so that the whole menu still has an order.
  const shown = kinds
    .filter((kind) => tab === 'all' || tab === kind)
    .flatMap((kind) => items.filter(({ category }) => category === kind))
    .filter(({ name, description }) => `${name} ${description}`.toLowerCase().includes(words));

  return (
    <>
      {/* The tabs stay in view, so that nobody has to scroll back up for another kind. */}
      <div className="z-20 flex items-center gap-x-6 bg-page py-1.5 max-xl:contents xl:sticky xl:top-(--top)">
        <div className="-mx-1 min-w-0 overflow-x-auto bg-page px-1 max-xl:sticky max-xl:top-[calc(var(--top)+2.5rem)] max-xl:z-20 max-xl:shrink-0 min-[65rem]:max-xl:top-(--top) xl:flex-1 [scrollbar-width:none] [&>div]:w-max [&>div]:flex-nowrap">
          <WordTabs
            label={t('food.groups')}
            options={[
              { value: 'all', label: t('food.all') },
              ...kinds.map((kind) => ({ value: kind, label: t(`food.group.${kind}`) })),
            ]}
            value={tab}
            onChange={(next) => onView({ tab: next, search: '' })}
          />
        </div>
        <label className="flex h-11 shrink-0 items-center gap-2 border-b border-line-strong transition-colors focus-within:border-action xl:w-60">
          <SearchIcon className="shrink-0 text-mist" />
          <span className="sr-only">{t('food.search')}</span>
          <input
            type="search"
            value={search}
            // Somebody who searches means the whole menu.
            onChange={(event) => onView({ tab: 'all', search: event.target.value })}
            placeholder={t('food.search')}
            className="h-full w-full min-w-0 bg-transparent font-medium placeholder:font-normal placeholder:text-soft focus:outline-none"
          />
        </label>
      </div>

      {shown.length === 0 && (
        <div role="status" className="motion-seen py-12">
          <p className="text-xl">{t('food.none')}</p>
          <Button look="second" className="mt-5" onClick={() => onView({ tab: 'all', search: '' })}>
            {t('food.showAll')}
          </Button>
        </div>
      )}
      <h2 className="sr-only">{t(tab === 'all' ? 'food.all' : `food.group.${tab}`)}</h2>
      <ul
        key={tab}
        className="mt-3 grid grid-cols-1 gap-2.5 max-sm:gap-1.5 sm:grid-cols-[repeat(auto-fill,minmax(17rem,1fr))]"
      >
        {shown.map((item, index) => (
          <FoodCard
            key={item.id}
            item={item}
            index={index}
            quantity={chosen[item.id] ?? 0}
            problem={problemOf(item)}
            onChange={(quantity) => onChange(item.id, quantity)}
          />
        ))}
      </ul>
    </>
  );
}
