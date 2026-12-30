import { isFilledIn, site } from '@/config/site';
import type { Showtime } from '@/features/showtimes';
import type { Movie } from './schemas';
import { titleLang } from './titleLang';

/** Search engines must not learn a [bracketed] value that is still waiting for the real one. */
const known = (value: string | undefined) => (value && isFilledIn(value) ? value : undefined);
const person = (name: string) => ({ '@type': 'Person', name });
/** An empty list says nothing, so it is left out. */
const some = <T>(list: T[]) => (list.length > 0 ? list : undefined);

const theatre = () => ({
  '@type': 'MovieTheater',
  name: site.name,
  telephone: known(site.hotline),
  address: {
    '@type': 'PostalAddress',
    streetAddress: known(site.address.street),
    addressLocality: known(site.address.city),
    addressCountry: site.address.country,
  },
});

/** The movie and each of its showings as schema.org facts. `origin` is "https://…" of the site. */
export function movieFactsForSearch(movie: Movie, showings: readonly Showtime[], origin: string) {
  const whole = (address: string) => new URL(address, origin).href;
  const page = whole(`/movies/${movie.slug}`);
  const id = `${page}#movie`;
  const image = movie.posterUrl && whole(movie.posterUrl);
  const director = known(movie.director);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Movie',
        '@id': id,
        url: page,
        name: movie.title,
        alternateName: movie.originalTitle,
        description: movie.synopsis || undefined,
        image,
        genre: movie.genres,
        inLanguage: movie.language === 'English' ? 'en' : titleLang(movie.language),
        duration: movie.durationMin && `PT${movie.durationMin}M`,
        datePublished: movie.releaseDate,
        contentRating: known(movie.ageRating),
        countryOfOrigin: { '@type': 'Country', name: movie.originCountry },
        director: director && person(director),
        actor: some(movie.cast.filter(({ name }) => known(name)).map(({ name }) => person(name))),
      },
      ...showings.map((showing) => ({
        '@type': 'ScreeningEvent',
        name: movie.title,
        startDate: showing.startsAt,
        endDate: showing.endsAt,
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        videoFormat: showing.format,
        image,
        location: theatre(),
        workPresented: { '@id': id },
        offers: {
          '@type': 'Offer',
          url: whole(`/book/${showing.id}/seats`),
          price: showing.priceFrom.amount / 100,
          priceCurrency: showing.priceFrom.currency,
          availability:
            showing.availability === 'sold_out'
              ? 'https://schema.org/SoldOut'
              : 'https://schema.org/InStock',
        },
      })),
    ],
  };
}
