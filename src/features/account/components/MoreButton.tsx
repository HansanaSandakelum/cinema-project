import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import { Button } from '@/shared/ui/Button';
import { FormFailure } from '@/shared/ui/FormFailure';

type Pages = Pick<
  UseInfiniteQueryResult,
  'hasNextPage' | 'fetchNextPage' | 'isFetchingNextPage' | 'isFetchNextPageError' | 'error'
>;

/** Loads the next part of a long list. It is not there when everything is on the screen. */
export function MoreButton({ list, label }: { list: Pages; label: string }) {
  if (!list.hasNextPage) return null;
  return (
    <div className="mt-5">
      <Button
        look="second"
        onClick={() => void list.fetchNextPage()}
        loading={list.isFetchingNextPage}
      >
        {label}
      </Button>
      <FormFailure error={list.isFetchNextPageError ? list.error : null} />
    </div>
  );
}
