import '../text';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatMoney, rupees } from '@/shared/lib/money';
import { HomeSection } from '@/shared/ui/HomeSection';
import { EarningsSlider, startSpend } from './EarningsSlider';

/** What members earn, on the home page. */
export function RewardsSection() {
  const { t } = useTranslation('rewards');
  const [spend, setSpend] = useState(startSpend);
  return (
    <HomeSection title={t('sectionTitle')} to="/rewards" linkText={t('see')}>
      <div className="motion-reveal">
        <p className="text-xl text-mist">
          {t('title', { spend: formatMoney(rupees(spend)) })} {t('titleEnd')}
        </p>
        <EarningsSlider compact spend={spend} onChange={setSpend} />
      </div>
    </HomeSection>
  );
}
