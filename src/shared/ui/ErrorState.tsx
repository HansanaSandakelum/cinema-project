import { useTranslation } from 'react-i18next';
import { useErrorText } from '@/shared/i18n/useErrorText';
import { Button } from './Button';

interface ErrorStateProps {
  error: unknown;
  onRetry?: () => void;
  retrying?: boolean;
}

export function ErrorState({ error, onRetry, retrying = false }: ErrorStateProps) {
  const { t } = useTranslation(['common', 'errors']);
  const { message, requestId } = useErrorText()(error);
  return (
    <div role="alert" className="motion-seen py-10">
      <p className="text-[clamp(2.25rem,4.4vw,4rem)] display">{t('errors:title')}</p>
      <p className="mt-4 max-w-[34em] text-xl text-mist">{message}</p>
      {onRetry && (
        <Button size="large" className="mt-7" onClick={onRetry} loading={retrying}>
          {t('tryAgain')}
        </Button>
      )}
      {requestId && (
        <p className="mt-6 text-[0.9375rem] text-soft">{t('errors:reference', { requestId })}</p>
      )}
    </div>
  );
}
