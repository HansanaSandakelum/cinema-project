/** Link or redirect to the sign-in page. Afterwards the person comes back to `path`. */
export const signInFrom = (path: string) => ({ to: '/sign-in', state: { from: path } });

/** Where the person came from. Only an address inside this site counts. */
export function cameFrom(state: unknown): string | undefined {
  const from = (state as { from?: unknown } | null)?.from;
  return typeof from === 'string' && /^\/(?![/\\]|sign-in)/.test(from) ? from : undefined;
}

/** Where to go after signing in. A new member adds a name first, unless a booking is waiting. */
export function pathAfterSignIn(from: string | undefined, hasName: boolean): string {
  if (!hasName && (!from || from.startsWith('/account'))) return '/account/details';
  return from ?? '/account/tickets';
}

/** Closing goes back to an open page. The account itself would only ask to sign in again. */
export const pathAfterClose = (from: string | undefined): string =>
  from && !from.startsWith('/account') ? from : '/';
