import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cx } from '@/shared/lib/cx';
import { CloseIcon } from './icons';
import { MessagesContext, type ToastTone } from './messages';

interface ToastItem {
  id: number;
  text: string;
  tone: ToastTone;
}

const SHOWN_FOR = 6000;
let nextId = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [announcement, setAnnouncement] = useState('');

  const close = useCallback((id: number) => {
    setToasts((all) => all.filter((toast) => toast.id !== id));
  }, []);
  const messages = useMemo(
    () => ({
      toast: (text: string, tone: ToastTone = 'neutral') =>
        setToasts((all) => [...all.slice(-2), { id: ++nextId, text, tone }]),
      // The extra space makes a repeated message count as new.
      announce: (text: string) =>
        setAnnouncement((last) => (last === text ? `${text}\u00a0` : text)),
    }),
    [],
  );

  return (
    <MessagesContext value={messages}>
      {children}
      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>
      <div
        role="region"
        aria-label={t('notifications')}
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-26 z-60 flex flex-col items-center gap-2 sm:bottom-6"
      >
        {toasts.map((toast) => (
          <Toast key={toast.id} {...toast} onClose={close} />
        ))}
      </div>
    </MessagesContext>
  );
}

function Toast({ id, text, tone, onClose }: ToastItem & { onClose: (id: number) => void }) {
  const { t } = useTranslation();
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (held) return;
    const timer = setTimeout(() => onClose(id), SHOWN_FOR);
    return () => clearTimeout(timer);
  }, [held, id, onClose]);

  return (
    <div
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className={cx(
        'motion-dock-up rounded-control pointer-events-auto flex max-w-lg items-center gap-3 py-2 pr-2 pl-5',
        tone === 'danger' ? 'bg-danger-panel text-danger-text' : 'bg-text text-ink',
      )}
    >
      <span>{text}</span>
      <button
        type="button"
        aria-label={t('close')}
        onClick={() => onClose(id)}
        className="motion-press flex size-11 shrink-0 items-center justify-center rounded-chip hover:bg-current/10"
      >
        <CloseIcon width={16} height={16} />
      </button>
    </div>
  );
}
