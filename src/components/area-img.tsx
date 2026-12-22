"use client";

// An area tile's picture. When a picture fails to load it moves to the next
// one in the list, and shows nothing when none loads.

import { useEffect, useRef, useState } from "react";

export function AreaImg({ srcs, className }: { srcs: string[]; className?: string }) {
  const [i, setI] = useState(0);
  const ref = useRef<HTMLImageElement>(null);
  const next = () => setI((n) => n + 1);

  // A picture can fail before the page becomes interactive, when onError is
  // not listening yet. Look once the picture is on the page.
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) next();
  }, [i]);

  if (i >= srcs.length) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={ref} key={srcs[i]} src={srcs[i]} alt="" loading="lazy" className={className} onError={next} />
  );
}
