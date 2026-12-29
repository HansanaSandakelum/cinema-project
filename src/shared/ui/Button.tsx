import type { ComponentProps, MouseEvent } from 'react';
import { Link, type LinkProps } from 'react-router';
import { cx } from '@/shared/lib/cx';
import { buttonClass, type ButtonLook, type ButtonSize } from './buttonStyles';

interface Look {
  look?: ButtonLook;
  size?: ButtonSize;
}

interface ButtonProps extends ComponentProps<'button'>, Look {
  /** Shows that work is going on and ignores more clicks. The button keeps its focus. */
  loading?: boolean;
}

export function Button({
  look = 'primary',
  size = 'normal',
  loading = false,
  className,
  children,
  onClick,
  type = 'button',
  ...rest
}: ButtonProps) {
  const click = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) event.preventDefault();
    else onClick?.(event);
  };
  return (
    <button
      type={type}
      className={buttonClass(look, size, className)}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onClick={click}
      {...rest}
    >
      <span className={cx(loading && 'motion-breathe opacity-60')}>{children}</span>
      {loading && (
        <span
          aria-hidden="true"
          className="motion-breathe absolute inset-x-6 bottom-2 h-0.5 bg-current"
        />
      )}
    </button>
  );
}

export function ButtonLink({
  look = 'primary',
  size = 'normal',
  className,
  ...rest
}: Omit<LinkProps, 'className'> & Look & { className?: string }) {
  return <Link className={buttonClass(look, size, className)} {...rest} />;
}
