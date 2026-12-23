"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/playback";

// False until the first page has mounted, so the static HTML shows at once and only later
// navigations ease in.
let hasNavigated = false;

/**
 * Re-mounts on every navigation (a Next.js template), so the new page can ease in (REQ-2). It is
 * scrolled into view only when its top is outside the viewport.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [animate] = useState(() => hasNavigated);

  useEffect(() => {
    if (!hasNavigated) {
      hasNavigated = true;
      return;
    }
    const top = ref.current?.getBoundingClientRect().top ?? 0;
    if (top < 0 || top > window.innerHeight) {
      ref.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  }, []);

  return (
    <div ref={ref} id="content" data-testid="page" className={`scroll-mt-4 ${animate ? "page-enter" : ""}`}>
      {children}
    </div>
  );
}
