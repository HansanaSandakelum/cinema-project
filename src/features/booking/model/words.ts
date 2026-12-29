const list = new Intl.ListFormat('en');

/** "F7, F8 and F9" */
export const listOf = (names: readonly string[]): string => list.format(names);
