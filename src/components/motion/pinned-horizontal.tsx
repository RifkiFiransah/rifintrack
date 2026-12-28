"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";

export function PinnedHorizontal({
  id,
  className = "",
  header,
  children,
  footer,
}: {
  id?: string;
  className?: string;
  header: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!section || !sticky || !viewport || !track) return;

    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let active = false;

    function clearPinned() {
      active = false;
      section?.classList.remove("is-pinned");
      section?.style.removeProperty("height");
      if (track) track.style.transform = "";
    }

    function update() {
      frame = 0;
      if (!active || !section || !sticky || !viewport || !track) return;

      const rect = section.getBoundingClientRect();
      const distance = Math.max(
        0,
        section.offsetHeight - sticky.offsetHeight,
      );
      const progress =
        distance > 0 ? Math.min(1, Math.max(0, -rect.top / distance)) : 0;
      const maxTranslate = Math.max(
        0,
        track.scrollWidth - viewport.clientWidth,
      );
      track.style.transform = `translate3d(${-(progress * maxTranslate).toFixed(2)}px, 0, 0)`;
    }

    function measure() {
      if (!section || !sticky || !viewport || !track) return;

      if (!desktopQuery.matches || reducedQuery.matches) {
        clearPinned();
        return;
      }

      active = true;
      section.classList.add("is-pinned");
      const maxTranslate = Math.max(
        0,
        track.scrollWidth - viewport.clientWidth,
      );
      section.style.height = `${sticky.offsetHeight + maxTranslate}px`;
      update();
    }

    function onScroll() {
      if (!active || frame) return;
      frame = window.requestAnimationFrame(update);
    }

    function onResize() {
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      measure();
    }

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    desktopQuery.addEventListener("change", onResize);
    reducedQuery.addEventListener("change", onResize);

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(track);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      desktopQuery.removeEventListener("change", onResize);
      reducedQuery.removeEventListener("change", onResize);
      resizeObserver.disconnect();
      clearPinned();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`pinned-section scroll-mt-28 ${className}`}
    >
      <div
        ref={stickyRef}
        className="pinned-sticky py-14 sm:py-20 lg:py-10"
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          {header}
        </div>

        <div className="mx-auto mt-8 w-full max-w-6xl px-4 sm:px-6">
          <div
            ref={viewportRef}
            className="pinned-viewport pb-2"
            role="region"
            aria-label="Langkah penggunaan RiFinTrack"
          >
            <div ref={trackRef} className="pinned-track">
              {children}
            </div>
          </div>
        </div>

        <p className="mt-3 px-4 text-center text-xs text-text-muted sm:px-6 lg:hidden">
          Geser kartu ke samping untuk melihat semua langkah.
        </p>
        <p className="mt-3 hidden items-center justify-center gap-2 px-4 text-xs text-text-muted sm:px-6 lg:flex">
          Terus scroll untuk melihat langkah berikutnya
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </p>

        {footer ? (
          <div className="mx-auto mt-6 w-full max-w-6xl px-4 sm:px-6">
            {footer}
          </div>
        ) : null}
      </div>
    </section>
  );
}
