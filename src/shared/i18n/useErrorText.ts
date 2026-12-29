import { useTranslation } from 'react-i18next';
import { site } from '@/config/site';
import { ApiError } from '@/shared/api/errors';

/** Plain words for an error, and the number support staff can look up. */
export function useErrorText() {
  const { t } = useTranslation('errors');
  return (error: unknown): { message: string; requestId: string | undefined } => {
    if (!(error instanceof ApiError)) return { message: t('UNKNOWN'), requestId: undefined };
    const message =
      error.code === 'SEAT_LIMIT'
        ? t('SEAT_LIMIT', { max: site.maxSeatsPerBooking })
        : t(error.code);
    return { message, requestId: error.requestId };
  };
}
