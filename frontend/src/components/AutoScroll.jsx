import { Children, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const ROTATE_INTERVAL_MS = 4000;
const INTERACTION_PAUSE_MS = 5000;

/**
 * Auto-rotating banner carousel showing one featured spotlight slide at a time
 * without duplicating items. Pauses for 5 seconds on user interaction, then resumes.
 */
export default function AutoScroll({ title, subtitle, children }) {
  const slides = Children.toArray(children);
  const slideCount = slides.length;
  const resumeTimerRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

  useEffect(() => {
    if (activeIndex >= slideCount && slideCount > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, slideCount]);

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
    if (isPaused || prefersReducedMotion || slideCount <= 1) return undefined;

    const intervalId = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, ROTATE_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [isPaused, prefersReducedMotion, slideCount]);

  if (slideCount === 0) return null;

  function goToSlide(index) {
    pauseAndScheduleResume();
    setActiveIndex(((index % slideCount) + slideCount) % slideCount);
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        </div>

        {slideCount > 1 && (
          <div className="flex items-center gap-2">
            <span className="mr-1 font-mono text-xs text-muted">
              {String(activeIndex + 1).padStart(2, '0')} / {String(slideCount).padStart(2, '0')}
            </span>
            <button
              type="button"
              aria-label="Scroll previous"
              onClick={() => goToSlide(activeIndex - 1)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-secondary"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Scroll next"
              onClick={() => goToSlide(activeIndex + 1)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-secondary"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <div
        data-testid="autoscroll-carousel"
        aria-roledescription="carousel"
        aria-label={title}
        onPointerDown={pauseAndScheduleResume}
        onTouchStart={pauseAndScheduleResume}
        onWheel={pauseAndScheduleResume}
        onMouseEnter={pauseAndScheduleResume}
        onFocusCapture={pauseAndScheduleResume}
        className="overflow-hidden rounded-[28px] border border-border bg-card shadow-brand"
      >
        <div
          data-testid="autoscroll-track"
          className="flex transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {slides.map((slide, idx) => (
            <div
              key={slide.key || idx}
              aria-hidden={idx !== activeIndex}
              className="w-full shrink-0"
            >
              {slide}
            </div>
          ))}
        </div>
      </div>

      {slideCount > 1 && (
        <div className="flex items-center justify-center gap-2 pt-1" role="tablist" aria-label="Banner slides">
          {slides.map((_, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Go to slide ${idx + 1}`}
                onClick={() => goToSlide(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  active ? 'w-8 bg-primary' : 'w-2.5 bg-border hover:bg-muted'
                }`}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
