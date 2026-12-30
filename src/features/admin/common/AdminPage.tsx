import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { PageMeta } from '@/shared/ui/PageTitle';
import { RisingTitle } from '@/shared/ui/RisingTitle';

interface AdminPageProps {
  title: string;
  intro?: string;
  /** The buttons beside the title. */
  actions?: ReactNode;
  /** What is open for editing. It stands beside the list, and below it on a narrow screen. */
  panel?: ReactNode;
  children: ReactNode;
}

/** The frame of every staff page. */
export function AdminPage({ title, intro, actions, panel, children }: AdminPageProps) {
  const { t } = useTranslation('admin');
  return (
    <div className="px-4.5 py-6 sm:px-9 sm:pt-8 sm:pb-24">
      <PageMeta title={`${title}, ${t('title')}`} personal />
      <div className="flex flex-wrap items-center justify-between gap-3.5">
        <RisingTitle text={title} className="text-[clamp(2.25rem,4vw,3.5rem)]" />
        {actions && <div className="motion-seen flex flex-wrap gap-2.5">{actions}</div>}
      </div>
      {intro && <p className="mt-2.5 max-w-[44em] text-mist">{intro}</p>}
      <div className="mt-6 flex flex-col gap-9 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1 max-xl:w-full">{children}</div>
        {panel}
      </div>
    </div>
  );
}
