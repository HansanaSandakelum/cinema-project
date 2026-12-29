export { sendMessage } from './api/visitApi';
export { mapsLink } from './model/mapsLink';
export { contactMessageSchema, type ContactMessage } from './model/schemas';

export const visitPage = async () => ({ Component: (await import('./pages/VisitPage')).VisitPage });
export const visitSection = async () => ({
  Component: (await import('./components/VisitSection')).VisitSection,
});
