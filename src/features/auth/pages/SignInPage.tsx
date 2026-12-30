import '../text';
import { useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useLocation } from 'react-router';
import { useMe } from '@/features/account';
import { CloseIcon } from '@/shared/ui/icons';
import { PageMeta } from '@/shared/ui/PageTitle';
import { testBarHeight, TestSiteBar } from '@/shared/ui/TestSiteBar';
import { CodeStep } from '../components/CodeStep';
import { MobileStep } from '../components/MobileStep';
import { PosterWall } from '../components/PosterWall';
import { cameFrom, pathAfterClose, pathAfterSignIn } from '../model/returnPath';

/** A mobile number, then a code. The same two steps make a new account. */
export function SignInPage() {
  const { t } = useTranslation('auth');
  const from = cameFrom(useLocation().state);
  const me = useMe();
  // The number stays in memory. It is never saved or put in the address.
  const [mobile, setMobile] = useState('');
  const [isSent, setIsSent] = useState(false);

  if (me.data) return <Navigate to={pathAfterSignIn(from, me.data.name !== '')} replace />;
  const closeTo = pathAfterClose(from);
  return (
    <div
      style={{ '--top': testBarHeight } as CSSProperties}
      className="relative isolate flex min-h-[max(100dvh,40rem)] flex-col overflow-clip"
    >
      <PageMeta title={t('meta')} description={t('description')} />
      <PosterWall />
      <TestSiteBar />
      <header>
        <Link
          to={closeTo}
          aria-label={t(closeTo === '/' ? 'closeHome' : 'close')}
          className="motion-press motion-fade absolute top-[calc(var(--top)+1.25rem)] right-4.5 z-1 flex size-13 items-center justify-center rounded-2xl bg-panel/80 hover:bg-seat sm:right-6"
        >
          <CloseIcon />
        </Link>
      </header>
      <main
        id="content"
        className="side-padding flex flex-1 flex-col items-center justify-center pt-20 pb-20"
      >
        {isSent ? (
          <CodeStep mobile={mobile} onChange={() => setIsSent(false)} />
        ) : (
          <MobileStep
            mobile={mobile}
            onSent={(number) => {
              setMobile(number);
              setIsSent(true);
            }}
          />
        )}
      </main>
    </div>
  );
}
