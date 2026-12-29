import { useTranslation } from 'react-i18next';
import photo from '@/assets/hall.jpg';

const sizes = [640, 1280, 1600];
const versions = (format: string) =>
  sizes.map((width) => `/images/hall/hall-${width}.${format} ${width}w`).join(', ');

/**
 * The small versions are made by scripts/hall-images.mjs before every build.
 * `first` is for the page that opens with this photo. Elsewhere it waits until it is near.
 */
export function HallPhoto({ first }: { first: boolean }) {
  const { t } = useTranslation('hall');
  return (
    <picture>
      <source type="image/avif" srcSet={versions('avif')} sizes="100vw" />
      <source type="image/webp" srcSet={versions('webp')} sizes="100vw" />
      <img
        src={photo}
        alt={t('photo')}
        width={1600}
        height={1067}
        {...(first ? { fetchPriority: 'high' } : { loading: 'lazy' })}
        className="motion-settle absolute inset-0 size-full object-cover object-[50%_55%]"
      />
    </picture>
  );
}
