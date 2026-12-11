import { describe, expect, it } from "vitest";
import { toMyPerspective } from "./timelineService.js";

const gold = [
  { minute: 0, blueLead: 0 },
  { minute: 10, blueLead: 1500 },
];
const objectives = [
  { minute: 8, type: "DRAGON", teamId: 100 },
  { minute: 21, type: "BARON", teamId: 200 },
];

describe("toMyPerspective", () => {
  it("en el equipo azul la ventaja se queda igual", () => {
    const result = toMyPerspective(gold, objectives, 100);

    expect(result.gold).toEqual([
      { minute: 0, lead: 0 },
      { minute: 10, lead: 1500 },
    ]);
    expect(result.objectives.map((objective) => objective.mine)).toEqual([true, false]);
  });

  it("en el equipo rojo se le da la vuelta a la ventaja y a los objetivos", () => {
    const result = toMyPerspective(gold, objectives, 200);

    expect(result.gold).toEqual([
      { minute: 0, lead: 0 },
      { minute: 10, lead: -1500 },
    ]);
    expect(result.objectives.map((objective) => objective.mine)).toEqual([false, true]);
  });

  it("rechaza datos guardados con un formato inesperado", () => {
    expect(() => toMyPerspective([{ minute: "x" }], [], 100)).toThrow();
  });
});
