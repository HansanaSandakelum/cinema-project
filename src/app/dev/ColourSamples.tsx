const colours = [
  ['page', 'bg-page ring-1 ring-line ring-inset'],
  ['strip', 'bg-strip'],
  ['raised', 'bg-raised'],
  ['panel', 'bg-panel'],
  ['seat', 'bg-seat'],
  ['action', 'bg-action'],
  ['action-hover', 'bg-action-hover'],
  ['highlight', 'bg-highlight'],
  ['urgent', 'bg-urgent'],
  ['taken', 'bg-taken'],
  ['line-quiet', 'bg-line-quiet'],
  ['line-strong', 'bg-line-strong'],
  ['soft', 'bg-soft'],
  ['mist', 'bg-mist'],
  ['text', 'bg-text'],
  ['danger-text', 'bg-danger-text'],
  ['danger-panel', 'bg-danger-panel'],
] as const;

export function ColourSamples() {
  return (
    <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
      {colours.map(([name, className]) => (
        <li key={name}>
          <span className={`block h-20 ${className}`} />
          <span className="mt-1 block text-[0.9375rem]">{name}</span>
        </li>
      ))}
    </ul>
  );
}
