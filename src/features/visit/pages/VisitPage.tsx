import '../text';
import { useTranslation } from 'react-i18next';
import { PageMeta } from '@/shared/ui/PageTitle';
import { usePageAction } from '@/shared/ui/pageAction';
import { ContactForm } from '../components/ContactForm';
import { Questions } from '../components/Questions';
import { VisitIntro } from '../components/VisitIntro';
import { mapsLink } from '../model/mapsLink';

export function VisitPage() {
  const { t } = useTranslation('visit');
  usePageAction(mapsLink ? { label: t('maps'), to: mapsLink } : null);
  return (
    <>
      <PageMeta title={t('meta')} description={t('description')} />
      <div className="-mt-(--top)">
        <VisitIntro level={1} />
      </div>
      <section className="side-padding flex flex-col gap-16 pt-20 pb-15 lg:flex-row lg:gap-[8vw] lg:pt-27.5">
        <div className="motion-reveal min-w-0 flex-1">
          <Questions />
        </div>
        <div className="motion-reveal min-w-0 lg:w-[38vw]">
          <ContactForm />
        </div>
      </section>
    </>
  );
}
