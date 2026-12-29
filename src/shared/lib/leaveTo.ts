/** Leaves the site for an address that the API sent. Only web pages are allowed. */
export function leaveTo(address: string) {
  const url = new URL(address, window.location.origin);
  if (url.protocol !== 'https:' && url.origin !== window.location.origin) {
    throw new Error('Refused to open an address that is not secure');
  }
  window.location.assign(url.href);
}
