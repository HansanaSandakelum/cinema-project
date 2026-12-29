import { useState, type CSSProperties } from 'react';
import { Outlet } from 'react-router';
import { PageActionContext, type PageAction } from '@/shared/ui/pageAction';
import { HomePlaceContext, type HomePlace } from './homePlace';
import { PhoneBar } from './PhoneBar';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { testBarHeight, TestSiteBar } from '@/shared/ui/TestSiteBar';

/** Public pages. `--top` is the space that the fixed bars cover. */
export function SiteLayout() {
  const [action, setAction] = useState<PageAction | null>(null);
  const [place, setPlace] = useState<HomePlace | null>(null);
  // On the home page the button books the showing that is open in the list, so it stays with the list.
  const phoneAction = place === null || place === 'today' ? action : null;
  return (
    <PageActionContext value={setAction}>
      <HomePlaceContext value={setPlace}>
        <div
          style={{ '--test-bar': testBarHeight } as CSSProperties}
          className="[--top:var(--test-bar)] sm:[--top:calc(var(--test-bar)+4.25rem)]"
        >
          <div className="fixed inset-x-0 top-0 z-40">
            <TestSiteBar />
            <SiteHeader action={action} place={place} />
          </div>
          <main id="content" className="min-h-dvh pt-(--top)">
            <Outlet />
          </main>
          <SiteFooter />
          <PhoneBar action={phoneAction} place={place} />
        </div>
      </HomePlaceContext>
    </PageActionContext>
  );
}
