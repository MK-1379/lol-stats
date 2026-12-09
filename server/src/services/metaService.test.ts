import { describe, expect, it } from "vitest";
import { formatPatch } from "./metaService.js";

describe("formatPatch", () => {
  it("convierte la versión de Data Dragon al nombre del parche por año", () => {
    expect(formatPatch("16.24.1")).toBe("26.24");
    expect(formatPatch("15.1.1")).toBe("25.1");
  });

  it("deja igual las versiones antiguas, anteriores a 2025", () => {
    expect(formatPatch("14.23.1")).toBe("14.23");
  });

  it("devuelve null si la versión no tiene el formato esperado", () => {
    expect(formatPatch("lolpatch_7.20")).toBeNull();
  });
});
