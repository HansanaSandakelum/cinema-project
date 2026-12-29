import { useState } from 'react';
import { ApiError } from '@/shared/api/errors';
import { Button } from '@/shared/ui/Button';
import { Countdown } from '@/shared/ui/Countdown';
import { Dialog } from '@/shared/ui/Dialog';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { useMessages } from '@/shared/ui/messages';
import { Panel } from '@/shared/ui/Panel';
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton';
import { StatusTag } from '@/shared/ui/StatusTag';

const seatTaken = new ApiError({
  status: 409,
  code: 'SEAT_TAKEN',
  message: 'Seat taken',
  requestId: 'req-sample',
});

export function StatusSamples() {
  const { toast } = useMessages();
  const [open, setOpen] = useState(false);
  const [until] = useState(() => new Date(Date.now() + 65_000).toISOString());
  const close = () => setOpen(false);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <StatusTag>Paid</StatusTag>
        <StatusTag tone="highlight">Running low</StatusTag>
        <StatusTag tone="light">Checked in</StatusTag>
        <StatusTag tone="danger">Sold out</StatusTag>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <Button look="second" onClick={() => toast('Details saved')}>
          Show a message
        </Button>
        <Button look="second" onClick={() => toast('Someone just took F8', 'danger')}>
          Show a problem
        </Button>
        <Button look="second" onClick={() => setOpen(true)}>
          Open a dialog
        </Button>
      </div>
      <p>
        Your seats are held for <Countdown until={until} />
      </p>
      <Panel className="max-w-md">Panel, for staff admin only</Panel>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Remove this showing?"
        description="65 people have tickets. Removing this showing refunds all of them."
        actions={
          <>
            <Button onClick={close}>Remove and refund</Button>
            <Button look="second" onClick={close}>
              Keep it
            </Button>
          </>
        }
      />
    </div>
  );
}

export function StateSamples() {
  const [retrying, setRetrying] = useState(false);
  return (
    <div className="grid gap-10 lg:grid-cols-3">
      <SkeletonGroup className="space-y-3 py-10">
        <Skeleton className="h-16 w-4/5" />
        <Skeleton className="h-5" />
        <Skeleton className="h-5 w-3/5" />
      </SkeletonGroup>
      <EmptyState
        title="No local movies on Saturday"
        text="Sunday has two."
        action={<Button size="large">See Sunday</Button>}
      />
      <ErrorState error={seatTaken} onRetry={() => setRetrying(!retrying)} retrying={retrying} />
    </div>
  );
}
