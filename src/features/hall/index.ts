export { getHalls } from './api/hallApi';
export { useHall } from './api/hallQueries';
export { hallSchema, type Hall } from './model/schemas';

export const hallPage = async () => ({ Component: (await import('./pages/HallPage')).HallPage });
export const hallSection = async () => ({
  Component: (await import('./components/HallSection')).HallSection,
});
