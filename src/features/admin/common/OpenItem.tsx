import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { SidePanel } from './SidePanel';
import { NEW } from './useOpenItem';

interface OpenItemProps<Item> {
  openId: string | undefined;
  /** Missing until the list has arrived. */
  items: readonly Item[] | undefined;
  idOf: (item: Item) => string;
  /** The title of the panel for a new item, or for one that exists. */
  title: (item: Item | undefined) => string;
  onClose: () => void;
  children: (item: Item | undefined) => ReactNode;
}

/** The panel beside a list: a new item, one from the list, or a note that it is not there. */
export function OpenItem<Item>(props: OpenItemProps<Item>) {
  const { openId, items, idOf, title, onClose, children } = props;
  const { t } = useTranslation('admin');
  if (!openId || !items) return null;
  const item = items.find((one) => idOf(one) === openId);
  if (!item && openId !== NEW) {
    return (
      <SidePanel key={openId} title={t('gone.title')} onClose={onClose}>
        <p>{t('gone.text')}</p>
      </SidePanel>
    );
  }
  return (
    <SidePanel key={openId} title={title(item)} onClose={onClose}>
      {children(item)}
    </SidePanel>
  );
}
