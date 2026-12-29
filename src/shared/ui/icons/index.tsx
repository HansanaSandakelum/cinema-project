import type { ReactNode, SVGProps } from 'react';

type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'>;

/** Stroke icons, hidden from screen readers. The control around them carries the name. */
function icon(size: number, children: ReactNode, strokeWidth = 1.7) {
  return function Icon(props: IconProps) {
    return (
      <svg
        width="20"
        height="20"
        viewBox={`0 0 ${size} ${size}`}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        {...props}
      >
        {children}
      </svg>
    );
  };
}

export const SearchIcon = icon(
  20,
  <>
    <circle cx="9" cy="9" r="6" />
    <path d="M13.5 13.5 17 17" />
  </>,
);
export const AccountIcon = icon(
  20,
  <>
    <circle cx="10" cy="7" r="3.5" />
    <path d="M3.5 17C4.5 13.2 7 12 10 12s5.5 1.2 6.5 5" />
  </>,
);
export const CloseIcon = icon(20, <path d="M4 4 16 16M16 4 4 16" />);
export const BackIcon = icon(20, <path d="M12 4 6 10l6 6" />);
export const PlusIcon = icon(20, <path d="M10 4v12M4 10h12" />);
export const MinusIcon = icon(20, <path d="M4 10h12" />);
export const PlayIcon = icon(26, <path d="M7 4.5v17L21 13Z" fill="currentColor" />, 2.6);
export const PauseIcon = icon(20, <path d="M7 4v12M13 4v12" />, 2.4);
export const CheckIcon = icon(20, <path d="m4 10.5 4 4 8-9" />, 2.4);
export const SortIcon = icon(20, <path d="M10 4v12m0 0 4-4m-4 4-4-4" />);
export const HomeIcon = icon(20, <path d="m3 9 7-6 7 6v8h-5v-5H8v5H3Z" />, 1.6);
export const MoviesIcon = icon(
  20,
  <path d="M3 4h4v12H3ZM8.5 4H12v12H8.5ZM13.5 4H17v12h-3.5Z" />,
  1.6,
);
export const TicketIcon = icon(20, <path d="M2 5h16v3a2 2 0 0 0 0 4v3H2v-3a2 2 0 0 0 0-4Z" />, 1.6);
export const StarIcon = icon(
  20,
  <path d="m10 2.5 2.3 4.8 5.2.7-3.8 3.6 1 5.2-4.7-2.6-4.7 2.6 1-5.2L2.5 8l5.2-.7Z" />,
  1.6,
);
export const TodayIcon = icon(24, <path d="M4 20v-8h5v8M10 20V5h5v15M16 20V9h5v11" />, 1.8);
export const ScheduleIcon = icon(24, <path d="M3 6h11M8 12h13M5 18h11" />, 3.5);
export const FilmIcon = icon(24, <path d="M3 5h18v14H3ZM8 5v14M16 5v14" />, 1.8);
export const BookingsIcon = icon(
  24,
  <path d="M3 7h18v3.5a1.5 1.5 0 0 0 0 3V17H3v-3.5a1.5 1.5 0 0 0 0-3Z" />,
  1.8,
);
export const FoodIcon = icon(
  24,
  <path d="M6 9h12l-1.5 12h-9ZM6 9a3 3 0 0 1 4-4 3 3 0 0 1 5 0 3 3 0 0 1 3 4" />,
  1.8,
);
export const OffersIcon = icon(
  24,
  <>
    <circle cx="7.5" cy="7.5" r="2.5" />
    <circle cx="16.5" cy="16.5" r="2.5" />
    <path d="M18 5 6 19" />
  </>,
  1.8,
);
export const MembersIcon = icon(
  24,
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21q0-7 8-7t8 7" />
  </>,
  1.8,
);
export const StaffIcon = icon(24, <path d="M5 11h14v9H5ZM8 11V8a4 4 0 0 1 8 0v3" />, 1.8);

export function LogoMark(props: IconProps) {
  return (
    <svg width="30" height="21" viewBox="0 0 34 24" aria-hidden="true" {...props}>
      <path d="M0 0H34V8a4 4 0 0 0 0 8V24H0V16a4 4 0 0 0 0-8Z" className="fill-action" />
      <path d="M13 6 23 12 13 18Z" className="fill-ink" />
    </svg>
  );
}
export const WheelchairIcon = icon(
  20,
  <>
    <circle cx="8" cy="3.4" r="1.1" fill="currentColor" />
    <path d="M8 6.5v5h5l2 5M8 8.5h4M6 9.6a4.3 4.3 0 1 0 5.6 5.4" />
  </>,
);
