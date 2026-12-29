import { cx } from '@/shared/lib/cx';
import { Button } from '@/shared/ui/Button';
import type { BookingBarContent } from './barContent';

interface NextButtonProps {
  content: BookingBarContent;
  label: string;
  className?: string;
}

/** The one way on. Its words say what comes next. */
export function NextButton({ content, label, className }: NextButtonProps) {
  const { busy = false, dimmed = false, form, onPress } = content;
  return (
    <Button
      type={form ? 'submit' : 'button'}
      form={form}
      onClick={onPress}
      loading={busy}
      aria-disabled={busy || dimmed || undefined}
      className={cx('shrink-0 px-5 whitespace-nowrap', dimmed && 'opacity-55', className)}
    >
      {label}
    </Button>
  );
}
