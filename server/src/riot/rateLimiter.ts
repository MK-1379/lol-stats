export type RateWindow = { limit: number; ms: number };

function defaultSleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export class RateLimiter {
  private timestamps: number[] = [];

  constructor(
    private windows: RateWindow[],
    private now: () => number = Date.now,
    private sleep: (ms: number) => Promise<void> = defaultSleep,
  ) {}

  waitTime() {
    const now = this.now();
    const longest = Math.max(...this.windows.map((window) => window.ms));
    this.timestamps = this.timestamps.filter((time) => now - time < longest);

    let wait = 0;
    for (const { limit, ms } of this.windows) {
      const inWindow = this.timestamps.filter((time) => now - time < ms);
      if (inWindow.length >= limit) {
        const oldestToExpire = inWindow[inWindow.length - limit];
        wait = Math.max(wait, oldestToExpire + ms - now);
      }
    }
    return wait;
  }

  async acquire() {
    let wait = this.waitTime();
    while (wait > 0) {
      await this.sleep(wait);
      wait = this.waitTime();
    }
    this.timestamps.push(this.now());
  }
}
