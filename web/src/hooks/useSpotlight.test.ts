import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSpotlight } from "./useSpotlight";

function mockHover(matches: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches, media: query }));
}

function movePointer(target: Element, clientX: number, clientY: number) {
  const event = new MouseEvent("pointermove", { bubbles: true, clientX, clientY });
  target.dispatchEvent(event);
}

describe("useSpotlight", () => {
  let surface: HTMLElement;
  let child: HTMLElement;

  beforeEach(() => {
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      callback(0);
      return 1;
    });
    surface = document.createElement("section");
    surface.className = "panel";
    surface.getBoundingClientRect = () => ({ left: 100, top: 50 }) as DOMRect;
    child = document.createElement("p");
    surface.append(child);
    document.body.append(surface);
  });

  afterEach(() => {
    surface.remove();
    vi.unstubAllGlobals();
  });

  it("coloca el foco donde está el puntero, relativo a la superficie", () => {
    mockHover(true);
    renderHook(() => useSpotlight(".panel"));

    movePointer(child, 160, 80);

    expect(surface.style.getPropertyValue("--spot-x")).toBe("60px");
    expect(surface.style.getPropertyValue("--spot-y")).toBe("30px");
  });

  it("no hace nada en pantallas táctiles", () => {
    mockHover(false);
    renderHook(() => useSpotlight(".panel"));

    movePointer(child, 160, 80);

    expect(surface.style.getPropertyValue("--spot-x")).toBe("");
  });

  it("deja de escuchar al desmontarse", () => {
    mockHover(true);
    const { unmount } = renderHook(() => useSpotlight(".panel"));
    unmount();

    movePointer(child, 160, 80);

    expect(surface.style.getPropertyValue("--spot-x")).toBe("");
  });
});
