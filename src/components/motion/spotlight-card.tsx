"use client";

import { useRef, type HTMLAttributes, type PointerEvent } from "react";

export function SpotlightCard({
  className = "",
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  }

  return (
    <div
      {...props}
      ref={ref}
      onPointerMove={handlePointerMove}
      className={`spotlight-card ${className}`}
    >
      {children}
    </div>
  );
}
