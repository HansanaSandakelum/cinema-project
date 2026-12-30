const reference = /^[a-z]{2,4}\d{3,}$/i;

/**
 * The booking reference in what was scanned or typed: "YC 4827", or the text of a ticket such as
 * "TEST:YC4827:a1b2c3". Returns undefined when it is not one of our tickets.
 */
export const readTicketCode = (text: string): string | undefined =>
  text
    .split(':')
    .map((part) => part.replace(/[\s-]/g, ''))
    .find((part) => reference.test(part))
    ?.toUpperCase();
