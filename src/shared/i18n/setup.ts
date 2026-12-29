import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { site } from '@/config/site';
import common from './en/common.json';
import errors from './en/errors.json';

/**
 * Text that every visitor needs is loaded here. A part that few people open, such as
 * staff admin, adds its own file with `addText` when it loads.
 * To add Sinhala or Tamil, add the folder `si/` or `ta/` and list it in `resources`.
 */
void i18n.use(initReactI18next).init({
  lng: site.languages[0],
  fallbackLng: 'en',
  defaultNS: 'common',
  resources: { en: { common, errors } },
  interpolation: { escapeValue: false }, // React already escapes text.
});

export const addText = (namespace: string, text: object) =>
  i18n.addResourceBundle('en', namespace, text, true, true);

export { i18n };
