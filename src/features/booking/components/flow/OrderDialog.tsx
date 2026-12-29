import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog } from '@/shared/ui/Dialog';

/** The order on a phone or a tablet, where it has no place beside the step. */
export function OrderDialog({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const { t } = useTranslation('booking');
  return (
    <Dialog open onOpenChange={onClose} title={t('order.title')}>
      {children}
    </Dialog>
  );
}
