import { cx } from '@/shared/lib/cx';
import { Button, ButtonLink } from '@/shared/ui/Button';
import type { ButtonSize } from '@/shared/ui/buttonStyles';
import type { PageAction } from '@/shared/ui/pageAction';

interface ActionButtonProps {
  action: PageAction;
  size?: ButtonSize;
  className?: string;
}

/** The brass button of the page, in the top bar or the phone bar. */
export function ActionButton({ action, size = 'normal', className }: ActionButtonProps) {
  const look = cx('motion-fade whitespace-nowrap', className);
  return action.to ? (
    <ButtonLink to={action.to} size={size} className={look}>
      {action.label}
    </ButtonLink>
  ) : (
    <Button
      onClick={action.onPress}
      aria-disabled={action.onPress ? undefined : true}
      size={size}
      className={look}
    >
      {action.label}
    </Button>
  );
}
