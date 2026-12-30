import { createBrowserRouter, Navigate, Outlet, type RouteObject } from 'react-router';
import { env } from '@/config/env';
import { accountLayout, detailsPage, pointsPage, ticketsPage } from '@/features/account';
import { signInPage } from '@/features/auth';
import {
  bookingLayout,
  foodPage,
  paymentPage,
  returnPage,
  seatsPage,
  ticketPage,
  timesPage,
} from '@/features/booking';
import { aboutPage, advertisePage, careersPage, creditsPage, policyPage } from '@/features/company';
import { hallPage } from '@/features/hall';
import { moviePage, moviesPage, prefetchMovies } from '@/features/movies';
import { offersPage } from '@/features/offers';
import { rewardsPage } from '@/features/rewards';
import { prefetchWeek } from '@/features/showtimes';
import { visitPage } from '@/features/visit';
import { queryClient } from '@/shared/api/queryClient';
import { RouteError } from './errors/RouteError';
import { RootLayout } from './layouts/RootLayout';
import { SiteLayout } from './layouts/SiteLayout';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

/** Catches a broken page inside its layout, so that the menu stays. */
const guarded = (children: RouteObject[]): RouteObject[] => [
  { element: <Outlet />, errorElement: <RouteError />, children },
];

/** Asks for the movies and times while the page is loading. The page itself shows any failure. */
function browseData() {
  void prefetchMovies(queryClient);
  void prefetchWeek(queryClient);
  return null;
}

const siteRoutes: RouteObject = {
  element: <SiteLayout />,
  errorElement: <RouteError />,
  children: guarded([
    { path: '/', loader: browseData, element: <HomePage /> },
    { path: '/movies', loader: browseData, lazy: moviesPage },
    { path: '/movies/:slug', loader: browseData, lazy: moviePage },
    { path: '/hall', lazy: hallPage },
    { path: '/offers', lazy: offersPage },
    { path: '/visit', lazy: visitPage },
    { path: '/about', lazy: aboutPage },
    { path: '/careers', lazy: careersPage },
    { path: '/advertise', lazy: advertisePage },
    ...['terms', 'privacy', 'refunds'].map((slug) => ({
      path: `/policies/${slug}`,
      lazy: policyPage,
    })),
    { path: '/credits', lazy: creditsPage },
    { path: '/book/return', lazy: returnPage },
    { path: '/tickets/:reference', lazy: ticketPage },
    { path: '/rewards', lazy: rewardsPage },
    {
      path: '/account',
      lazy: accountLayout,
      children: [
        { index: true, element: <Navigate to="/account/tickets" replace /> },
        { path: 'tickets', lazy: ticketsPage },
        { path: 'points', lazy: pointsPage },
        { path: 'details', lazy: detailsPage },
      ],
    },
    { path: '*', element: <NotFoundPage /> },
  ]),
};

/** A full screen without the menu. */
const signInRoute: RouteObject = {
  path: '/sign-in',
  lazy: signInPage,
  errorElement: <RouteError />,
};

const bookingRoutes: RouteObject = {
  path: '/book/:showtimeId',
  lazy: bookingLayout,
  errorElement: <RouteError />,
  children: guarded([
    { index: true, element: <Navigate to="seats" replace /> },
    { path: 'seats', lazy: seatsPage },
    { path: 'food', lazy: foodPage },
    { path: 'payment', lazy: paymentPage },
    { path: '*', element: <NotFoundPage /> },
  ]),
};

const timesRoute: RouteObject = {
  path: '/movies/:slug/tickets',
  loader: browseData,
  lazy: timesPage,
  errorElement: <RouteError />,
};

/** The whole of staff admin is one more bundle, so that visitors never download any of it. */
const staff = () => import('@/features/admin');
const adminRoutes: RouteObject = {
  path: '/admin',
  lazy: async () => ({ Component: (await import('./layouts/AdminLayout')).AdminLayout }),
  errorElement: <RouteError />,
  children: guarded([
    { index: true, lazy: async () => (await staff()).todayPage() },
    { path: 'schedule', lazy: async () => (await staff()).schedulePage() },
    { path: 'movies', lazy: async () => (await staff()).moviesPage() },
    { path: 'bookings', lazy: async () => (await staff()).bookingsPage() },
    { path: 'food', lazy: async () => (await staff()).foodPage() },
    { path: 'offers', lazy: async () => (await staff()).offersPage() },
    { path: 'members', lazy: async () => (await staff()).membersPage() },
    { path: 'staff', lazy: async () => (await staff()).staffPage() },
    { path: '*', element: <NotFoundPage /> },
  ]),
};

const testPayment: RouteObject = {
  path: '/test-payment/:reference',
  lazy: async () => ({
    Component: (await import('@/mocks/payment/TestPaymentPage')).TestPaymentPage,
  }),
};

const devRoutes: RouteObject = {
  path: '/dev/ui',
  lazy: async () => ({ Component: (await import('./dev/UiPage')).UiPage }),
};

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteError />,
    HydrateFallback: () => null,
    children: [
      siteRoutes,
      signInRoute,
      timesRoute,
      bookingRoutes,
      adminRoutes,
      ...(env.useMocks ? [testPayment] : []),
      ...(import.meta.env.DEV ? [devRoutes] : []),
    ],
  },
]);
