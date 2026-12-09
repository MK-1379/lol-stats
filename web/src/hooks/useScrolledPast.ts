import { useEffect, useState } from "react";

export function useScrolledPast(offset: number) {
  const [scrolledPast, setScrolledPast] = useState(false);

  useEffect(() => {
    function update() {
      setScrolledPast(window.scrollY > offset);
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [offset]);

  return scrolledPast;
}
