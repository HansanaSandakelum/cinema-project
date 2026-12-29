import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { staffRoleSchema } from '@/features/admin';
import dev from '@/shared/i18n/en/dev.json';
import { addText } from '@/shared/i18n/setup';
import { motionChoices, setMotionChoice, useMotionChoice } from '@/shared/lib/motionChoice';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { useMessages } from '@/shared/ui/messages';
import { Select } from '@/shared/ui/Select';
import { db, resetDb, saveDb } from './db/store';
import type { MockState } from './db/types';
import { forcedResults, forceNext, useForced } from './force';

addText('dev', dev);
const nobody = 'none';

/** Development only: decide what the mock API does next, and who is signed in. */
export function DevPanel() {
  const { t } = useTranslation(['dev', 'common']);
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState<MockState['session']>(() => ({ ...db().session }));
  const forced = useForced();
  const motion = useMotionChoice();
  const queryClient = useQueryClient();
  const { toast } = useMessages();

  const openPanel = () => {
    setSession({ ...db().session });
    setOpen(true);
  };
  const changeSession = (change: MockState['session']) => {
    Object.assign(db().session, change);
    saveDb();
    setSession({ ...db().session });
    void queryClient.invalidateQueries();
  };
  const reset = () => {
    resetDb();
    setSession({ ...db().session });
    void queryClient.invalidateQueries();
    toast(t('panel.resetDone'));
  };

  return (
    <>
      <button
        type="button"
        onClick={openPanel}
        className="motion-press fixed right-3 bottom-24 z-40 min-h-11 rounded-chip bg-strip px-3 text-[0.9375rem] font-semibold text-mist ring-1 ring-line hover:text-text sm:right-auto sm:bottom-3 sm:left-18"
      >
        {t('panel.open')}
        {forced !== 'none' && <span className="text-action">: {t(`panel.${forced}`)}</span>}
      </button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={t('panel.title')}
        actions={
          <Button look="second" onClick={reset}>
            {t('panel.reset')}
          </Button>
        }
      >
        <div className="space-y-5">
          <Select
            boxed
            label={t('panel.next')}
            value={forced}
            hint={forced === 'none' ? undefined : t('panel.waiting')}
            options={forcedResults.map((value) => ({ value, label: t(`panel.${value}`) }))}
            onChange={(event) =>
              forceNext(forcedResults.find((value) => value === event.target.value) ?? 'none')
            }
          />
          <Select
            boxed
            label={t('panel.member')}
            value={session.memberId ?? nobody}
            options={[
              { value: nobody, label: t('panel.signedOut') },
              ...db().members.map(({ id, name, mobile }) => ({ value: id, label: name || mobile })),
            ]}
            onChange={({ target }) =>
              changeSession({ memberId: target.value === nobody ? undefined : target.value })
            }
          />
          <Select
            boxed
            label={t('panel.staff')}
            value={db().staff.find(({ id }) => id === session.staffId)?.role ?? nobody}
            options={[
              { value: nobody, label: t('panel.staffNone') },
              ...staffRoleSchema.options.map((role) => ({
                value: role,
                label: t(`roles.${role}`),
              })),
            ]}
            onChange={({ target }) =>
              changeSession({ staffId: db().staff.find(({ role }) => role === target.value)?.id })
            }
          />
          <Select
            boxed
            label={t('panel.motion')}
            value={motion}
            options={motionChoices.map((value) => ({ value, label: t(`common:motion.${value}`) }))}
            onChange={({ target }) =>
              setMotionChoice(motionChoices.find((value) => value === target.value) ?? 'system')
            }
          />
        </div>
      </Dialog>
    </>
  );
}
