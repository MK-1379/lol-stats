import { useEffect } from "react";

export function useSpotlight(selector: string) {
  useEffect(() => {
    if (!window.matchMedia?.("(hover: hover)").matches) return;

    let frame = 0;
    let lastEvent: PointerEvent | null = null;

    const paint = () => {
      frame = 0;
      if (!(lastEvent?.target instanceof Element)) return;
      const surface = lastEvent.target.closest<HTMLElement>(selector);
      if (!surface) return;
      const box = surface.getBoundingClientRect();
      surface.style.setProperty("--spot-x", `${lastEvent.clientX - box.left}px`);
      surface.style.setProperty("--spot-y", `${lastEvent.clientY - box.top}px`);
    };

    const onMove = (event: PointerEvent) => {
      lastEvent = event;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [selector]);
}
