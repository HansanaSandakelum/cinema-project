/** The address that plays a YouTube video inside a page, without cookies. Null for other sites. */
export function trailerEmbedUrl(trailerUrl: string): string | null {
  const url = new URL(trailerUrl);
  const host = url.hostname.replace(/^www\./, '');
  const id =
    host === 'youtu.be'
      ? url.pathname.slice(1)
      : host === 'youtube.com'
        ? url.searchParams.get('v')
        : null;
  return id && /^[\w-]+$/.test(id)
    ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`
    : null;
}
