import { useEffect, useRef } from 'react';
import { Button } from './Button';

interface FormSentProps {
  title: string;
  text: string;
  again: string;
  onAgain: () => void;
}

/** Takes the place of a form after it was sent, and takes the focus so that it is read out. */
export function FormSent({ title, text, again, onAgain }: FormSentProps) {
  const heading = useRef<HTMLParagraphElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className="motion-seen">
      <p ref={heading} tabIndex={-1} className="display text-[2.5rem] outline-none">
        {title}
      </p>
      <p className="mt-4 text-xl text-mist">{text}</p>
      <Button look="second" className="mt-7" onClick={onAgain}>
        {again}
      </Button>
    </div>
  );
}
