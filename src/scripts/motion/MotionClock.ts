export class MotionClock {
  private elapsed = 0;
  private lastFrame: number | undefined;
  private request: number | undefined;

  constructor(private readonly draw: (elapsed: number) => void) {}

  setRunning(running: boolean): void {
    if (running === (this.request !== undefined)) {
      return;
    }
    if (running) {
      this.request = requestAnimationFrame(this.advance);
    } else {
      cancelAnimationFrame(this.request!);
      this.request = undefined;
      this.lastFrame = undefined;
    }
  }

  restart(): void {
    this.elapsed = 0;
    this.redraw();
  }

  redraw(): void {
    this.draw(this.elapsed);
  }

  private readonly advance = (now: number): void => {
    this.elapsed += (now - (this.lastFrame ?? now)) / 1000;
    this.lastFrame = now;
    this.redraw();
    this.request = requestAnimationFrame(this.advance);
  };
}
