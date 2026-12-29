import { useState, type CSSProperties, type ReactNode } from 'react';
import { testBarHeight, TestSiteBar } from '@/shared/ui/TestSiteBar';
import { BookingBar, PhoneBookingBar } from './BookingBar';
import type { BookingBarContent } from './barContent';
import { OrderDialog } from './OrderDialog';
import { PhoneSteps } from './StepList';
import type { stepLinks, Step } from './steps';

interface BookingFrameProps {
  step: Step;
  links: ReturnType<typeof stepLinks>;
  back: { to: string; label: string };
  /** The total and the next button. The first step has none. */
  content?: BookingBarContent | null;
  /** Everything chosen so far. It opens from the total when there is no room beside the step. */
  order?: ReactNode;
  children: ReactNode;
}

/** The frame around every step of buying a ticket: its own bar, the steps, and the content. */
export function BookingFrame(props: BookingFrameProps) {
  const { step, links, back, content = null, order, children } = props;
  const [openAt, setOpenAt] = useState<Step>();
  const openOrder = order ? () => setOpenAt(step) : undefined;
  return (
    <div
      style={{ '--test-bar': testBarHeight } as CSSProperties}
      className="[--top:var(--test-bar)] sm:[--top:calc(var(--test-bar)+4.25rem)]"
    >
      <div className="fixed inset-x-0 top-0 z-40">
        <TestSiteBar />
        <BookingBar step={step} links={links} back={back} content={content} onOrder={openOrder} />
      </div>
      <main id="content" className="flex min-h-dvh flex-col pt-(--top) max-sm:pb-24">
        <PhoneSteps step={step} />
        {children}
      </main>
      <PhoneBookingBar back={back} content={content} onOrder={openOrder} />
      {/* A link in it can lead to another step, and then it is closed again. */}
      {order && openAt === step && (
        <OrderDialog onClose={() => setOpenAt(undefined)}>{order}</OrderDialog>
      )}
    </div>
  );
}
