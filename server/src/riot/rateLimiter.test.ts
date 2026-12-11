import { describe, expect, it } from "vitest";
import { RateLimiter } from "./rateLimiter.js";

function fakeClock() {
  let time = 0;
  const sleeps: number[] = [];
  return {
    now: () => time,
    sleep: async (ms: number) => {
      sleeps.push(ms);
      time += ms;
    },
    advance: (ms: number) => {
      time += ms;
    },
    sleeps,
  };
}

describe("RateLimiter", () => {
  it("deja pasar las peticiones mientras no se llega al límite", async () => {
    const clock = fakeClock();
    const limiter = new RateLimiter([{ limit: 3, ms: 1000 }], clock.now, clock.sleep);

    await limiter.acquire();
    await limiter.acquire();
    await limiter.acquire();

    expect(clock.sleeps).toEqual([]);
  });

  it("espera hasta que caduca la petición más antigua de la ventana", async () => {
    const clock = fakeClock();
    const limiter = new RateLimiter([{ limit: 2, ms: 1000 }], clock.now, clock.sleep);

    await limiter.acquire();
    clock.advance(300);
    await limiter.acquire();
    await limiter.acquire();

    expect(clock.sleeps).toEqual([700]);
  });

  it("respeta la ventana más restrictiva cuando hay varias", async () => {
    const clock = fakeClock();
    const limiter = new RateLimiter(
      [
        { limit: 10, ms: 1000 },
        { limit: 3, ms: 120_000 },
      ],
      clock.now,
      clock.sleep,
    );

    for (let i = 0; i < 4; i++) {
      await limiter.acquire();
    }

    expect(clock.sleeps).toEqual([120_000]);
  });

  it("no espera nada cuando las peticiones antiguas ya han caducado", async () => {
    const clock = fakeClock();
    const limiter = new RateLimiter([{ limit: 1, ms: 1000 }], clock.now, clock.sleep);

    await limiter.acquire();
    clock.advance(1000);

    expect(limiter.waitTime()).toBe(0);
  });
});
