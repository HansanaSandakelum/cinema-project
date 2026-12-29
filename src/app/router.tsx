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
import { moviePage, moviesPage } from '@/features/movies';
import { offersPage } from '@/features/offers';
import { rewardsPage } from '@/features/rewards';
import { visitPage } from '@/features/visit';
import { RouteError } from './errors/RouteError';
import { RootLayout } from './layouts/RootLayout';
import { SiteLayout } from './layouts/SiteLayout';
import { homePage } from './pages/homeRoute';
import { LaterPage } from './pages/LaterPage';
import { NotFoundPage } from './pages/NotFoundPage';

/** Routes whose pages come in a later phase. */
const later = (phase: number, ...paths: string[]): RouteObject[] =>
  paths.map((path) => ({ path, element: <LaterPage phase={phase} /> }));

/** Catches a broken page inside its layout, so that the menu stays. */
const guarded = (children: RouteObject[]): RouteObject[] => [
  { element: <Outlet />, errorElement: <RouteError />, children },
];

const siteRoutes: RouteObject = {
  element: <SiteLayout />,
  errorElement: <RouteError />,
  children: guarded([
    { path: '/', lazy: homePage },
    { path: '/movies', lazy: moviesPage },
    { path: '/movies/:slug', lazy: moviePage },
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
  lazy: timesPage,
  errorElement: <RouteError />,
};

const adminRoutes: RouteObject = {
  path: '/admin',
  lazy: async () => ({ Component: (await import('./layouts/AdminLayout')).AdminLayout }),
  errorElement: <RouteError />,
  children: guarded([
    { index: true, element: <LaterPage phase={6} /> },
    ...later(6, 'schedule', 'movies', 'bookings', 'food', 'offers', 'members', 'staff'),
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
