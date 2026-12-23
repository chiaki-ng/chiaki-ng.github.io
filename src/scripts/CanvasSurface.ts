import type { Size } from './motion/ambientMotif';

export class CanvasSurface {
  readonly context: CanvasRenderingContext2D;
  private size: Size = { width: 0, height: 0 };

  constructor(
    private readonly canvas: HTMLCanvasElement,
    onResize: () => void,
  ) {
    this.context = CanvasSurface.contextOf(canvas);
    new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const scale = Math.min(devicePixelRatio, 2);
      this.size = { width, height };
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      onResize();
    }).observe(canvas);
  }

  static contextOf(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Canvas 2D is unavailable');
    }
    context.imageSmoothingQuality = 'high';
    return context;
  }

  static layer(width: number, height: number, draw: (context: CanvasRenderingContext2D) => void): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    draw(CanvasSurface.contextOf(canvas));
    return canvas;
  }

  get isEmpty(): boolean {
    return this.canvas.width === 0 || this.canvas.height === 0;
  }

  get pixelWidth(): number {
    return this.canvas.width;
  }

  get pixelHeight(): number {
    return this.canvas.height;
  }

  get cssSize(): Size {
    return this.size;
  }

  clear(): void {
    this.context.resetTransform();
    this.context.globalAlpha = 1;
    this.context.imageSmoothingQuality = 'high';
    this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
}
