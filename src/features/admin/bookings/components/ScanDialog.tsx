import { useState, type SubmitEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { Field } from '@/shared/ui/Field';
import { readTicketCode } from '../model/ticketCode';
import { canScan, useScanner } from './useScanner';

interface ScanDialogProps {
  open: boolean;
  onClose: () => void;
  onFound: (reference: string) => void;
}

/** Finds a booking with the camera, or by its reference. Checking in is the next step. */
export function ScanDialog({ open, onClose, onFound }: ScanDialogProps) {
  const { t } = useTranslation('admin');
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={t('scan.title')}
      description={t(canScan() ? 'scan.text' : 'scan.noCamera')}
    >
      <ScanForm onFound={onFound} />
    </Dialog>
  );
}

function ScanForm({ onFound }: Pick<ScanDialogProps, 'onFound'>) {
  const { t } = useTranslation('admin');
  const [text, setText] = useState('');
  const [error, setError] = useState<string>();
  const read = (code: string) => {
    const reference = readTicketCode(code);
    if (reference) onFound(reference);
    else setError(t('scan.wrong'));
  };
  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    read(text);
  };
  return (
    <div className="space-y-5">
      {canScan() && <Camera onCode={read} />}
      <form noValidate onSubmit={submit} className="flex flex-wrap items-start gap-2.5">
        <Field
          boxed
          label={t('scan.reference')}
          value={text}
          onChange={({ target }) => {
            setText(target.value);
            setError(undefined);
          }}
          error={error}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className="min-w-48 flex-1"
        />
        <Button type="submit" className="mt-7">
          {t('scan.find')}
        </Button>
      </form>
    </div>
  );
}

function Camera({ onCode }: { onCode: (text: string) => void }) {
  const { t } = useTranslation('admin');
  const { video, failed } = useScanner(onCode);
  if (failed) return <p role="status">{t('scan.blocked')}</p>;
  return (
    <video
      ref={video}
      muted
      playsInline
      aria-label={t('scan.camera')}
      className="rounded-control aspect-4/3 max-h-[45dvh] w-full bg-page object-cover"
    />
  );
}
