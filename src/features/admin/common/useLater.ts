import { useEffect, useState } from 'react';

/** The value once it has been quiet for a moment, so that typing does not send every letter. */
export function useLater<Value>(value: Value, ms = 300): Value {
  const [later, setLater] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setLater(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return later;
}
