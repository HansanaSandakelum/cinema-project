export const tabs = ['tickets', 'points', 'details'] as const;

export const tabOf = (pathname: string) =>
  tabs.find((tab) => pathname.startsWith(`/account/${tab}`)) ?? 'tickets';
