import * as Radix from '@radix-ui/react-dialog';
import { useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/lib/cx';
import { CloseIcon } from './icons';

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** For a risky action, the exact effect: who it touches and what happens to them. */
  description?: ReactNode;
  children?: ReactNode;
  /** Buttons, with the main one first. */
  actions?: ReactNode;
  /** For a video. */
  wide?: boolean;
}

export function Dialog(props: DialogProps) {
  const { open, onOpenChange, title, description, children, actions, wide = false } = props;
  const { t } = useTranslation();
  const opener = useRef<HTMLElement | null>(null);
  return (
    <Radix.Root open={open} onOpenChange={onOpenChange}>
      <Radix.Portal>
        <Radix.Overlay className="motion-fade fixed inset-0 z-50 bg-page/80 backdrop-blur-sm" />
        <Radix.Content
          {...(!description && { 'aria-describedby': undefined })}
          onOpenAutoFocus={() => {
            opener.current = document.activeElement as HTMLElement | null;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            // Closing can also have led somewhere new, which has the focus already.
            const { activeElement } = document;
            if (activeElement?.isConnected && activeElement !== document.body) return;
            // The button that opened it can be gone, for example after cancelling a booking.
            // One that opened by itself has no button.
            const target =
              opener.current?.isConnected && opener.current !== document.body
                ? opener.current
                : document.querySelector<HTMLElement>('h1[tabindex="-1"]');
            target?.focus();
          }}
          className={cx(
            'motion-dock-up rounded-panel fixed inset-x-4 bottom-4 z-50 mx-auto max-h-[calc(100dvh-2rem)] overflow-y-auto bg-strip p-6 sm:bottom-auto sm:top-[14vh] sm:p-8',
            wide ? 'max-w-5xl' : 'max-w-xl',
          )}
        >
          <div className="flex items-start justify-between gap-6">
            <Radix.Title className="text-[2rem] leading-tight font-medium tracking-[-0.04em]">
              {title}
            </Radix.Title>
            <Radix.Close
              aria-label={t('close')}
              className="motion-press rounded-control -mt-1 -mr-2 flex size-11 shrink-0 items-center justify-center hover:bg-seat/55"
            >
              <CloseIcon />
            </Radix.Close>
          </div>
          {description && (
            <Radix.Description className="mt-3 text-mist">{description}</Radix.Description>
          )}
          {children && <div className="mt-6">{children}</div>}
          {actions && <div className="mt-8 flex flex-wrap gap-2.5">{actions}</div>}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
