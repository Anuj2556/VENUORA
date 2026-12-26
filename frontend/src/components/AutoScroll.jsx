import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const INTERACTION_PAUSE_MS = 5000;
const SCROLL_SPEED_PX_PER_SEC = 48;

/**
 * Continuously auto-scrolling horizontal event rail.
 * Duplicates children seamlessly for smooth looping, pauses for 5 seconds
 * on user interaction, and automatically resumes.
 */
export default function AutoScroll({ title, subtitle, children }) {
  const railRef = useRef(null);
  const trackRef = useRef(null);
  const resumeTimerRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

  const pauseAndScheduleResume = useCallback(() => {
    setIsPaused(true);
    if (resumeTimerRef.current) {
      window.clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = window.setTimeout(() => {
      setIsPaused(false);
    }, INTERACTION_PAUSE_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return undefined;

    let frameId = 0;
    let lastTimestamp = null;
    let subPixelCarry = 0;

    function tick(timestamp) {
      const container = railRef.current;
      if (container) {
        if (lastTimestamp !== null) {
          const deltaSeconds = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
          subPixelCarry += deltaSeconds * SCROLL_SPEED_PX_PER_SEC;
          const step = Math.floor(subPixelCarry);
          if (step >= 1) {
            subPixelCarry -= step;
            const singleLoopWidth = trackRef.current?.scrollWidth || container.scrollWidth / 2;
            const nextLeft = container.scrollLeft + step;
            if (singleLoopWidth > 0 && nextLeft >= singleLoopWidth) {
              container.scrollLeft = nextLeft - singleLoopWidth;
            } else {
              container.scrollLeft = nextLeft;
            }
          }
        }
        lastTimestamp = timestamp;
      }
      frameId = window.requestAnimationFrame(tick);
    }

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPaused, prefersReducedMotion]);

  function scrollByOffset(offset) {
    pauseAndScheduleResume();
    railRef.current?.scrollBy({ left: offset, behavior: 'smooth' });
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Scroll previous"
            onClick={() => scrollByOffset(-340)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-secondary"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Scroll next"
            onClick={() => scrollByOffset(340)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-secondary"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        data-testid="autoscroll-rail"
        onPointerDown={pauseAndScheduleResume}
        onTouchStart={pauseAndScheduleResume}
        onWheel={pauseAndScheduleResume}
        onMouseEnter={pauseAndScheduleResume}
        onFocusCapture={pauseAndScheduleResume}
        className="flex gap-5 overflow-x-auto pb-3"
      >
        <div ref={trackRef} className="flex shrink-0 gap-5">
          {children}
        </div>
        <div aria-hidden="true" className="flex shrink-0 gap-5">
          {children}
        </div>
      </div>
    </section>
  );
}
