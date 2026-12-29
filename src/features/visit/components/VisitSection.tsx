import '../text';
import { useTranslation } from 'react-i18next';
import { ButtonLink } from '@/shared/ui/Button';
import { VisitIntro } from './VisitIntro';

/** Where the cinema is, at the end of the home page. */
export function VisitSection() {
  const { t } = useTranslation('visit');
  return (
    <VisitIntro level={2}>
      <ButtonLink to="/visit" look="second" className="mt-9">
        {t('plan')}
      </ButtonLink>
    </VisitIntro>
  );
}
