import '../text';
import { useTranslation } from 'react-i18next';
import { ButtonLink } from '@/shared/ui/Button';
import { HallHero } from './HallHero';
import { SeatSection } from './SeatSection';

/** The hall on the home page: the photo, then where to sit. */
export function HallSection() {
  const { t } = useTranslation('hall');
  return (
    <section aria-label={t('meta')}>
      <HallHero level={2} />
      <div className="side-padding flex flex-col gap-10 pt-16 pb-16">
        <SeatSection />
        <div>
          <ButtonLink to="/hall" look="second">
            {t('see')}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
