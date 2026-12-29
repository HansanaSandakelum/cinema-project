import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useErrorText } from '@/shared/i18n/useErrorText';
import { refusedFood } from '../flow/useCurrentQuote';

interface QuoteProblemProps {
  error: unknown;
  onRetry: () => void;
  /** Shown when food is the problem, for example a link back to the food step. */
  foodAction?: ReactNode;
}

/** Why there is no total right now. */
export function QuoteProblem({ error, onRetry, foodAction }: QuoteProblemProps) {
  const { t } = useTranslation();
  const food = Object.values(refusedFood(error))[0];
  const { message } = useErrorText()(error);
  return (
    <div role="alert" className="motion-seen text-danger-text">
      <p>{food ?? message}</p>
      {food ? (
        foodAction
      ) : (
        <button
          type="button"
          onClick={onRetry}
          className="min-h-11 font-medium text-text underline underline-offset-4"
        >
          {t('tryAgain')}
        </button>
      )}
    </div>
  );
}
