import type { ComponentProps } from 'react';
import { useLocation } from 'react-router';
import { site } from '@/config/site';

interface PageMetaProps {
  title: string;
  description?: string;
  /** The picture beside a shared link. Pages without their own show the hall. */
  image?: string | undefined;
  /** For pages that belong to one person, such as a ticket. Search engines leave them out. */
  personal?: boolean;
}

/** Made by scripts/hall-images.mjs in the size that shared links use. */
const HALL_PICTURE = '/images/hall/share.jpg';

/** Social sites need the whole address of a picture or page. */
const whole = (address: string) => new URL(address, window.location.origin).href;

/** Page name, description, address and social picture. React moves these into <head>. */
export function PageMeta({ title, description, image, personal = false }: PageMetaProps) {
  const { pathname } = useLocation();
  const full = `${title} | ${site.name}`;
  if (personal) {
    return (
      <>
        <title>{full}</title>
        <meta name="robots" content="noindex" />
      </>
    );
  }
  return (
    <>
      <title>{full}</title>
      {description && <meta name="description" content={description} />}
      {/* The path alone, so that a chosen day or filter is not a page of its own. */}
      <link rel="canonical" href={whole(pathname)} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={site.name} />
      <meta property="og:url" content={whole(pathname)} />
      <meta property="og:title" content={full} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:image" content={whole(image ?? HALL_PICTURE)} />
      <meta name="twitter:card" content="summary_large_image" />
    </>
  );
}

/** The h1 of a page. It takes focus after navigation (see app/useFocusTitle). */
export function PageTitle(props: ComponentProps<'h1'>) {
  return <h1 tabIndex={-1} {...props} />;
}
