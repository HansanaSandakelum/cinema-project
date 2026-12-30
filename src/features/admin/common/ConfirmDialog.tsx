import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { FormFailure } from '@/shared/ui/FormFailure';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** The exact effect: who it touches and what happens to them. */
  effect: ReactNode;
  /** Says what happens: "Refund Rs 4,150". */
  action: string;
  run: () => Promise<unknown>;
}

/** Asks once more before something that is hard to undo. It stays open when it fails. */
export function ConfirmDialog({ open, onClose, title, effect, action, run }: ConfirmDialogProps) {
  const { t } = useTranslation();
  const [state, setState] = useState<{ busy: boolean; failure: unknown }>({
    busy: false,
    failure: null,
  });
  const close = () => {
    setState({ busy: false, failure: null });
    onClose();
  };
  const confirm = async () => {
    setState({ busy: true, failure: null });
    try {
      await run();
      close();
    } catch (failure) {
      setState({ busy: false, failure });
    }
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !next && !state.busy && close()}
      title={title}
      description={effect}
      actions={
        <>
          <Button loading={state.busy} onClick={() => void confirm()}>
            {action}
          </Button>
          <Button look="second" disabled={state.busy} onClick={close}>
            {t('cancel')}
          </Button>
        </>
      }
    >
      {state.failure ? <FormFailure error={state.failure} /> : undefined}
    </Dialog>
  );
}
