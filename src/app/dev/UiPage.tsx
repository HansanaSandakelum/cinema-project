import { useTranslation } from 'react-i18next';
import dev from '@/shared/i18n/en/dev.json';
import { addText } from '@/shared/i18n/setup';
import { PageMeta, PageTitle } from '@/shared/ui/PageTitle';
import { ChoiceSamples } from './ChoiceSamples';
import { ColourSamples } from './ColourSamples';
import { ButtonSamples, FieldSamples } from './ControlSamples';
import { StateSamples, StatusSamples } from './MessageSamples';
import { MovieSamples } from './MovieSamples';
import { Section } from './Section';
import { TableSample } from './TableSample';

addText('dev', dev);

const sections = [
  ['buttons', ButtonSamples],
  ['fields', FieldSamples],
  ['choices', ChoiceSamples],
  ['movies', MovieSamples],
  ['status', StatusSamples],
  ['states', StateSamples],
  ['table', TableSample],
  ['colours', ColourSamples],
] as const;

export function UiPage() {
  const { t } = useTranslation('dev');
  return (
    <main id="content" className="side-padding py-14">
      <PageMeta title={t('ui.title')} personal />
      <div className="overflow-hidden pb-[0.12em]">
        <PageTitle className="display animate-letters text-hero">{t('ui.title')}</PageTitle>
      </div>
      <p className="motion-seen mt-4 text-xl text-mist">{t('ui.intro')}</p>
      {sections.map(([key, Samples]) => (
        <Section key={key} title={t(`ui.sections.${key}`)}>
          <Samples />
        </Section>
      ))}
    </main>
  );
}
