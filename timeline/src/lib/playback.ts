import { useCallback, useEffect, useRef, useState } from "react";

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** One moment of an animation: what to show, then how long to hold it. */
export type Frame = { show: () => void; ms: number };

/**
 * Plays frames one after the other; starting or stopping cancels whatever was playing. With reduced
 * motion every frame runs at once, so the reader sees only the end state.
 */
export function usePlayback() {
  const timer = useRef<number | undefined>(undefined);
  const [running, setRunning] = useState(false);

  const stop = useCallback(() => {
    window.clearTimeout(timer.current);
    setRunning(false);
  }, []);

  const play = useCallback(
    (frames: Frame[]) => {
      stop();
      if (prefersReducedMotion()) return frames.forEach((f) => f.show());
      const next = (i: number) => {
        if (i === frames.length) return setRunning(false);
        frames[i].show();
        timer.current = window.setTimeout(() => next(i + 1), frames[i].ms);
      };
      setRunning(true);
      next(0);
    },
    [stop],
  );

  useEffect(() => () => window.clearTimeout(timer.current), []);
  return { running, play, stop };
}
