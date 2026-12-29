import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { site } from '@/config/site';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { Stepper } from '@/shared/ui/Stepper';

interface TicketsDialogProps {
  /** The movie and the time, so that nobody books the wrong one. */
  about: string;
  onPick: (count: number) => void;
  onClose: () => void;
}

/** The first question after the time. The answer finds the best seats together. */
export function TicketsDialog({ about, onPick, onClose }: TicketsDialogProps) {
  const { t } = useTranslation('booking');
  const [count, setCount] = useState(1);
  return (
    <Dialog
      open
      onOpenChange={onClose}
      title={t('tickets.title')}
      description={about}
      actions={
        <Button
          size="large"
          className="w-full"
          onClick={() => {
            onPick(count);
            onClose();
          }}
        >
          {t('tickets.action')}
        </Button>
      }
    >
      <div className="flex justify-center [&_output]:min-w-24 [&_output]:text-[4.5rem] [&_output]:leading-none [&_output]:tracking-[-0.05em]">
        <Stepper
          item={t('tickets.item')}
          value={count}
          onChange={setCount}
          min={1}
          max={site.maxSeatsPerBooking}
        />
      </div>
      <p className="mt-5 text-center text-mist">
        {t('tickets.most', { max: site.maxSeatsPerBooking })}
      </p>
    </Dialog>
  );
}
