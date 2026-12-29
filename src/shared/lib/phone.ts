import * as z from 'zod';

/** The way the API sends and receives mobile numbers. */
export const mobileSchema = z.string().regex(/^\+947\d{8}$/, {
  error: 'Enter all 10 digits, starting with 0.',
});

/** What a person types in a form. It comes out the way the API wants it. */
export const mobileInputSchema = z.string().transform((value, context) => {
  const mobile = parseMobile(value);
  if (mobile) return mobile;
  context.addIssue({ code: 'custom' });
  return z.NEVER;
});

/** The way people here write a number: 077 123 4567. */
export const formatMobile = (mobile: string): string =>
  mobile.replace(/^\+94(\d{2})(\d{3})(\d{4})$/, '0$1 $2 $3');

/**
 * Turns 07XXXXXXXX or +947XXXXXXXX, with or without spaces, into +947XXXXXXXX.
 * Returns null when it is not a Sri Lankan mobile number.
 */
export function parseMobile(input: string): string | null {
  const match = /^(?:0|\+94)(7\d{8})$/.exec(input.replace(/[\s-]/g, ''));
  return match ? `+94${match[1]}` : null;
}
