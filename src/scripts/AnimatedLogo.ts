import { CanvasSurface } from './CanvasSurface';
import {
  artwork,
  bob,
  crossPivot,
  crossRect,
  eyelids,
  hop,
  signalRect,
  spinAngle,
  squareFill,
  wave,
  waveCount,
  waveLineWidth,
  type Rect,
} from './motion/logoMotion';
import { MotionClock } from './motion/MotionClock';

const navy = '#152d4f';
const lime = '#cddc28';
const margin = 24;
const padding = artwork.height * 0.22;
const fillOverlap = 4;

export class AnimatedLogo {
  private readonly surface: CanvasSurface;
  private readonly clock = new MotionClock((elapsed) => this.draw(elapsed));
  private base: HTMLCanvasElement | undefined;

  constructor(
    canvas: HTMLCanvasElement,
    private readonly image: HTMLImageElement,
  ) {
    this.surface = new CanvasSurface(canvas, () => this.rebuild());
  }

  setRunning(running: boolean): void {
    this.clock.setRunning(running);
  }

  rest(): void {
    this.clock.setRunning(false);
    this.clock.restart();
  }

  replay(): void {
    this.clock.restart();
  }

  private get scale(): number {
    return this.surface.pixelHeight / (artwork.height + padding * 2);
  }

  private rebuild(): void {
    if (this.surface.isEmpty) {
      return;
    }
    this.base = CanvasSurface.layer(this.surface.pixelWidth, this.surface.pixelHeight, (context) => {
      context.scale(this.scale, this.scale);
      context.translate(padding, padding);
      const frame = {
        x: -margin,
        y: -margin,
        width: artwork.width + margin * 2,
        height: artwork.height + margin * 2,
      };
      context.beginPath();
      for (const { x, y, width, height } of [frame, signalRect, crossRect]) {
        context.rect(x, y, width, height);
      }
      context.clip('evenodd');
      context.drawImage(this.image, -margin, -margin);
    });
    this.clock.redraw();
  }

  private draw(elapsed: number): void {
    if (!this.base) {
      return;
    }
    const { context } = this.surface;
    const lift = bob(elapsed);
    this.surface.clear();
    context.drawImage(this.base, 0, lift * this.scale);
    context.scale(this.scale, this.scale);
    context.translate(padding, padding + lift);
    this.drawWaves(context, elapsed);
    this.fill(context, navy, eyelids(elapsed));
    this.drawSquareFill(context, elapsed);
    this.drawCross(context, elapsed);
  }

  private drawWaves(context: CanvasRenderingContext2D, elapsed: number): void {
    context.strokeStyle = lime;
    context.lineWidth = waveLineWidth;
    context.lineCap = 'round';
    for (let index = 0; index < waveCount; index += 1) {
      const { startX, endX, baseY, controlX, controlY, opacity } = wave(elapsed, index);
      context.globalAlpha = opacity;
      context.beginPath();
      context.moveTo(startX, baseY);
      context.quadraticCurveTo(controlX, controlY, endX, baseY);
      context.stroke();
    }
    context.globalAlpha = 1;
  }

  private drawSquareFill(context: CanvasRenderingContext2D, elapsed: number): void {
    const { x, y, width, height } = squareFill(elapsed);
    this.fill(context, lime, [
      { x: x - fillOverlap, y, width: width + fillOverlap * 2, height: height + fillOverlap },
    ]);
  }

  private fill(context: CanvasRenderingContext2D, color: string, rects: Rect[]): void {
    context.fillStyle = color;
    for (const { x, y, width, height } of rects) {
      context.fillRect(x, y, width, height);
    }
  }

  private drawCross(context: CanvasRenderingContext2D, elapsed: number): void {
    const { x, y, width, height } = crossRect;
    context.translate(crossPivot.x, crossPivot.y + hop(elapsed));
    context.rotate((spinAngle(elapsed) * Math.PI) / 180);
    context.drawImage(
      this.image,
      x + margin,
      y + margin,
      width,
      height,
      x - crossPivot.x,
      y - crossPivot.y,
      width,
      height,
    );
  }
}
