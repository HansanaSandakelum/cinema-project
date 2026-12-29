import type { ComponentProps } from 'react';
import { site } from '@/config/site';

interface PageMetaProps {
  title: string;
  description?: string;
  image?: string | undefined;
}

/** Page name, description and social picture. React moves these into <head>. */
export function PageMeta({ title, description, image }: PageMetaProps) {
  const full = `${title} | ${site.name}`;
  return (
    <>
      <title>{full}</title>
      <meta property="og:title" content={full} />
      {description && <meta name="description" content={description} />}
      {description && <meta property="og:description" content={description} />}
      {image && <meta property="og:image" content={image} />}
    </>
  );
}

/** The h1 of a page. It takes focus after navigation (see app/useFocusTitle). */
export function PageTitle(props: ComponentProps<'h1'>) {
  return <h1 tabIndex={-1} {...props} />;
}
