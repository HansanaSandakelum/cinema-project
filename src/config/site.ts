import { env } from './env';

/**
 * Facts about the cinema that are not API data. Nothing else may hard-code them.
 * Text in [brackets] is not known yet. It stays visible until someone fills it in.
 */
export const site = {
  name: 'Your Cinema',
  address: { street: '[Street address]', city: '[City]', country: 'Sri Lanka' },
  hotline: '[Hotline number]',
  email: '[Email address]',
  visit: {
    boxOfficeOpens: '[time]',
    parkingSpaces: '[00]',
    buses: '[route numbers]',
    cancelLimit: '[2 hours]',
    lapAge: '[3]',
    ageRules: '[Age rule for each rating]',
    foodPolicy: '[Food policy]',
  },
  social: { facebook: '[Facebook]', instagram: '[Instagram]', tiktok: '[TikTok]' },
  currency: 'LKR',
  timeZone: 'Asia/Colombo',
  /** The gateway is not chosen yet. The backend sends people to it, so nothing here depends on it. */
  paymentProvider: '[PayHere or bank gateway]',
  paymentMethods: ['[Card]', '[LankaQR]', '[Mobile wallet]'],
  /** Food can be picked up this long before the movie. */
  foodReadyMinutes: 20,
  languages: ['en'],
  maxSeatsPerBooking: 10,
  isTestSite: env.testSite,
} as const;

/** False while a value is still a [bracketed] placeholder. */
export const isFilledIn = (value: string): boolean => !/^\[.*\]$/.test(value);
