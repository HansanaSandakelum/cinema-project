export { applyForJob, askAdPrices, getPage } from './api/companyApi';
export {
  advertiseInputSchema,
  jobApplicationSchema,
  type AdvertiseInput,
  type ContentPage,
  type JobApplication,
} from './model/schemas';

export const aboutPage = async () => ({
  Component: (await import('./pages/AboutPage')).AboutPage,
});
export const careersPage = async () => ({
  Component: (await import('./pages/CareersPage')).CareersPage,
});
export const advertisePage = async () => ({
  Component: (await import('./pages/AdvertisePage')).AdvertisePage,
});
export const policyPage = async () => ({
  Component: (await import('./pages/PolicyPage')).PolicyPage,
});
export const creditsPage = async () => ({
  Component: (await import('./pages/CreditsPage')).CreditsPage,
});
