import { CanvasSurface } from './CanvasSurface';
import { AmbientMotif, symbols, type Symbol } from './motion/ambientMotif';
import { smooth } from './motion/logoMotion';
import { MotionClock } from './motion/MotionClock';

const quietingDuration = 0.8;

export class AmbientBackground {
  private readonly surface: CanvasSurface;
  private readonly clock = new MotionClock((elapsed) => this.draw(elapsed));
  private readonly sprites: HTMLCanvasElement[];
  private elapsed = 0;
  private quieting = { from: 0, to: 0, start: -quietingDuration };

  constructor(canvas: HTMLCanvasElement, artwork: HTMLImageElement) {
    this.sprites = symbols.map((symbol) => AmbientBackground.tint(artwork, symbol));
    this.surface = new CanvasSurface(canvas, () => this.clock.redraw());
  }

  setRunning(running: boolean): void {
    this.clock.setRunning(running);
  }

  rest(): void {
    this.clock.setRunning(false);
    this.quieting = { ...this.quieting, start: -quietingDuration };
    this.clock.restart();
  }

  setQuiet(quiet: boolean, animated: boolean): void {
    this.quieting = {
      from: this.quietness,
      to: quiet ? 1 : 0,
      start: animated ? this.elapsed : this.elapsed - quietingDuration,
    };
    this.clock.redraw();
  }

  private get quietness(): number {
    const { from, to, start } = this.quieting;
    return from + (to - from) * smooth((this.elapsed - start) / quietingDuration);
  }

  private draw(elapsed: number): void {
    this.elapsed = elapsed;
    if (this.surface.isEmpty) {
      return;
    }
    const { context, cssSize, pixelWidth } = this.surface;
    const scale = pixelWidth / cssSize.width;
    const quietness = this.quietness;
    this.surface.clear();
    for (const motif of AmbientMotif.all) {
      const { x, y, side, rotation, opacity } = motif.frame(elapsed, cssSize, quietness);
      const sprite = this.sprites[motif.kind];
      const height = (side * sprite.height) / sprite.width;
      context.setTransform(scale, 0, 0, scale, x * scale, y * scale);
      context.rotate(rotation);
      context.globalAlpha = opacity;
      context.drawImage(sprite, -side / 2, -height / 2, side, height);
    }
  }

  private static tint(artwork: HTMLImageElement, { region, tint, round }: Symbol): HTMLCanvasElement {
    const { x, y, width, height } = region;
    return CanvasSurface.layer(width, height, (context) => {
      if (round) {
        context.beginPath();
        context.arc(width / 2, height / 2, width / 2, 0, Math.PI * 2);
        context.clip();
      }
      context.drawImage(artwork, x, y, width, height, 0, 0, width, height);
      context.globalCompositeOperation = 'source-in';
      context.fillStyle = tint;
      context.fillRect(0, 0, width, height);
    });
  }
}
