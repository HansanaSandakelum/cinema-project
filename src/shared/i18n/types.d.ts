import 'i18next';
import type account from './en/account.json';
import type auth from './en/auth.json';
import type booking from './en/booking.json';
import type company from './en/company.json';
import type hall from './en/hall.json';
import type movies from './en/movies.json';
import type offers from './en/offers.json';
import type rewards from './en/rewards.json';
import type visit from './en/visit.json';
import type admin from './en/admin.json';
import type common from './en/common.json';
import type dev from './en/dev.json';
import type errors from './en/errors.json';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: {
      common: typeof common;
      errors: typeof errors;
      admin: typeof admin;
      dev: typeof dev;
      account: typeof account;
      auth: typeof auth;
      booking: typeof booking;
      company: typeof company;
      hall: typeof hall;
      movies: typeof movies;
      offers: typeof offers;
      rewards: typeof rewards;
      visit: typeof visit;
    };
  }
}
