import { useTranslation } from 'react-i18next';
import { RisingTitle } from '@/shared/ui/RisingTitle';
import { HallPhoto } from './HallPhoto';

/** The photo of the hall over the whole screen, with its title. */
export function HallHero({ level }: { level: 1 | 2 }) {
  const { t } = useTranslation('hall');
  return (
    <div className="relative h-[min(100dvh,62.5vw)] min-h-170 overflow-clip">
      <HallPhoto first={level === 1} />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[62%] bg-linear-to-b from-page/0 to-page to-96%"
      />
      <div className="absolute inset-x-0 bottom-14 px-6 text-center">
        <RisingTitle
          level={level}
          text={t('title')}
          className="text-[clamp(3.375rem,10.5vw,15rem)]"
        />
      </div>
    </div>
  );
}
