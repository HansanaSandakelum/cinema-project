import type { CSSProperties } from 'react';
import { cx } from '@/shared/lib/cx';
import { PageTitle } from './PageTitle';

interface RisingTitleProps {
  text: string;
  /** 1 is the title of the page. 2 is a title further down, which rises when it is scrolled to. */
  level?: 1 | 2;
  id?: string;
  className?: string;
}

/** A large title. Its words climb out from behind an edge, one after another. */
export function RisingTitle({ text, level = 1, id, className }: RisingTitleProps) {
  const Title = level === 1 ? PageTitle : 'h2';
  return (
    <Title id={id} className={cx('display', className)}>
      {text.split(' ').map((word, index) => (
        <span key={index}>
          <span className="-mb-[0.14em] inline-block overflow-clip pr-[0.06em] pb-[0.14em] align-top">
            <span
              className={cx(
                'inline-block',
                level === 1 ? 'animate-letters motion-delay' : 'motion-reveal-letters',
              )}
              style={{ '--delay': `${150 + index * 90}ms`, '--word': index } as CSSProperties}
            >
              {word}
            </span>
          </span>{' '}
        </span>
      ))}
    </Title>
  );
}
