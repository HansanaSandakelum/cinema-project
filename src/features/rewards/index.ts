export { pointsForSpend, valueOfPoints } from './model/points';

export const rewardsPage = async () => ({
  Component: (await import('./pages/RewardsPage')).RewardsPage,
});
export const rewardsSection = async () => ({
  Component: (await import('./components/RewardsSection')).RewardsSection,
});
