import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useBlocker, type Location } from 'react-router';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';

const openItem = ({ search }: Location) => new URLSearchParams(search).get('open');
const isAfterSaving = ({ state }: Location) =>
  Boolean((state as { saved?: boolean } | null)?.saved);

/** Warns before a form with unsaved changes is left, also when the tab closes. */
export function LeaveGuard({ active }: { active: boolean }) {
  const { t } = useTranslation('admin');
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      active &&
      !isAfterSaving(nextLocation) &&
      (currentLocation.pathname !== nextLocation.pathname ||
        openItem(currentLocation) !== openItem(nextLocation)),
  );
  useEffect(() => {
    if (!active) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [active]);

  return (
    <Dialog
      open={blocker.state === 'blocked'}
      onOpenChange={(open) => !open && blocker.reset?.()}
      title={t('leave.title')}
      description={t('leave.text')}
      actions={
        <>
          <Button onClick={() => blocker.reset?.()}>{t('leave.stay')}</Button>
          <Button look="second" onClick={() => blocker.proceed?.()}>
            {t('leave.go')}
          </Button>
        </>
      }
    />
  );
}
