import { prefersReducedMotion } from "../hooks/useReducedMotion";

export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}
