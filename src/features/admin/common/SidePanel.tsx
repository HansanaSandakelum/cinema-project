import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CloseIcon } from '@/shared/ui/icons';
import { Panel } from '@/shared/ui/Panel';

interface SidePanelProps {
  title: string;
  onClose: () => void;
  /** Under the page instead of beside it, for the schedule. */
  below?: boolean;
  children: ReactNode;
}

/** The open item. Give it the id as key: each item takes the focus once, when it opens. */
export function SidePanel({ title, onClose, below = false, children }: SidePanelProps) {
  const { t } = useTranslation();
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <Panel
      aria-labelledby={id}
      className={
        below
          ? 'motion-dock-up mt-6'
          : 'motion-dock-up w-full xl:sticky xl:top-6 xl:max-h-[calc(100dvh-3rem)] xl:w-95 xl:shrink-0 xl:overflow-y-auto'
      }
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2
          id={id}
          ref={heading}
          tabIndex={-1}
          className="text-section leading-tight font-medium tracking-[-0.04em] outline-none"
        >
          {title}
        </h2>
        <button
          type="button"
          aria-label={t('close')}
          onClick={onClose}
          className="motion-press rounded-control -mt-1.5 -mr-2 flex size-11 shrink-0 items-center justify-center hover:bg-seat/55"
        >
          <CloseIcon />
        </button>
      </div>
      {children}
    </Panel>
  );
}
