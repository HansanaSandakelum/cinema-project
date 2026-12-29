import { cx } from '@/shared/lib/cx';

export type ButtonLook = 'primary' | 'second' | 'quiet';
export type ButtonSize = 'small' | 'normal' | 'large';

const looks: Record<ButtonLook, string> = {
  primary: 'bg-action text-ink font-semibold hover:bg-action-hover',
  second: 'bg-seat text-text font-medium hover:bg-seat/75',
  quiet: 'bg-transparent text-text font-medium underline-offset-4 hover:underline',
};

const sizes: Record<ButtonSize, string> = {
  small: 'min-h-11 px-5 text-base',
  normal: 'min-h-12 px-6',
  large: 'min-h-14.5 px-7.5 text-[1.1875rem]',
};

export const buttonClass = (look: ButtonLook, size: ButtonSize, extra?: string) =>
  cx(
    'motion-press rounded-control relative inline-flex items-center justify-center gap-2 text-center',
    'disabled:cursor-not-allowed disabled:opacity-50',
    looks[look],
    sizes[size],
    extra,
  );
