import { fireEvent, render } from '@testing-library/react';
import {
  createMemoryRouter,
  Outlet,
  RouterProvider,
  useLocation,
  type RouteObject,
} from 'react-router';
import type { ComponentType } from 'react';
import { Providers } from '@/app/providers';
import { createQueryClient } from '@/shared/api/queryClient';
import { PageActionContext, type PageAction } from '@/shared/ui/pageAction';
import { useState } from 'react';
import { ActionButton } from '@/app/layouts/ActionButton';

/** Shows the address and the button of the page, as the real layout does. */
function Frame() {
  const [action, setAction] = useState<PageAction | null>(null);
  const { pathname, search } = useLocation();
  return (
    <PageActionContext value={setAction}>
      <div role="banner">{action && <ActionButton action={action} />}</div>
      <output data-testid="address">{decodeURIComponent(pathname + search)}</output>
      <Outlet />
    </PageActionContext>
  );
}

/** Renders one page at an address, with the router and the providers of the app. */
export const renderPage = (
  path: string,
  load: () => Promise<{ Component: ComponentType }>,
  address: string,
) => renderRoutes([{ path, lazy: load }], address);

/** The same for pages that belong together. */
export function renderRoutes(routes: RouteObject[], address: string) {
  const router = createMemoryRouter(
    [
      {
        element: <Frame />,
        HydrateFallback: () => null,
        children: [...routes, { path: '*', element: <p>Another page</p> }],
      },
    ],
    { initialEntries: [address] },
  );
  return render(
    <Providers client={createQueryClient()}>
      <RouterProvider router={router} />
    </Providers>,
  );
}

/** Brings every section of the home page near the screen. See the stand-in in setup.ts. */
export const scrollToSections = () => fireEvent.scroll(window);
