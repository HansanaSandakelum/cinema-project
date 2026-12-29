import { useState } from 'react';
import { imageSrcSet } from '@/shared/lib/imageSources';

interface TicketBackdropProps {
  posterUrl: string | undefined;
  /** Written very large along the bottom. */
  seats: string;
}

/** The blurred poster, the sharp one that fades to the right, and the seats as decoration. */
export function TicketBackdrop({ posterUrl, seats }: TicketBackdropProps) {
  const [failed, setFailed] = useState(false);
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
      {posterUrl && !failed && (
        <div className="motion-sliver absolute inset-0">
          <img
            src={posterUrl}
            alt=""
            onError={() => setFailed(true)}
            className="absolute -top-[10%] -left-[10%] h-[120%] w-[120%] max-w-none object-cover object-[50%_30%] opacity-50 blur-[50px]"
          />
          <span className="absolute inset-0 bg-page/55" />
          <img
            src={posterUrl}
            srcSet={imageSrcSet(posterUrl, 'poster')}
            sizes="60vh"
            alt=""
            className="absolute inset-y-0 left-0 aspect-2/3 h-full max-w-[46vw] object-cover [mask-image:linear-gradient(90deg,black_62%,transparent)] max-sm:hidden"
          />
        </div>
      )}
      <p className="absolute inset-x-0 bottom-0 h-[min(15.5vw,25vh)] text-center text-[25vw] leading-[.86] font-medium tracking-[-0.065em] whitespace-nowrap text-text/13 max-sm:hidden">
        <span className="animate-letters inline-block">{seats}</span>
      </p>
    </div>
  );
}
