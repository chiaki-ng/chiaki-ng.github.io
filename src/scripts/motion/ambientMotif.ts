import type { Rect } from './logoMotion';

export interface Size {
  width: number;
  height: number;
}

export interface MotifFrame {
  x: number;
  y: number;
  side: number;
  rotation: number;
  opacity: number;
}

export interface Symbol {
  region: Rect;
  tint: string;
  round: boolean;
}

const blue = 'rgb(16% 35% 48%)';
const lime = 'rgb(80% 87% 10%)';

export const symbols: Symbol[] = [
  { region: { x: 507, y: 139, width: 545, height: 545 }, tint: blue, round: true },
  { region: { x: 1628, y: 203, width: 416, height: 416 }, tint: lime, round: false },
  { region: { x: 30, y: 228, width: 473, height: 420 }, tint: lime, round: false },
  { region: { x: 1090, y: 176, width: 472, height: 470 }, tint: lime, round: false },
];

const motifCount = 28;
const period = 28;

export class AmbientMotif {
  static readonly all = Array.from({ length: motifCount }, (_, slot) => new AmbientMotif(slot)).sort(
    (first, second) => first.depth - second.depth,
  );

  readonly kind: number;
  private readonly depth: number;
  private readonly phase: number;

  private constructor(private readonly slot: number) {
    this.kind = slot % symbols.length;
    this.depth = 0.25 + ((slot * 5) % 7) / 12;
    this.phase = ((slot * 11) % motifCount) / motifCount;
  }

  frame(elapsed: number, size: Size, quietness: number): MotifFrame {
    const progress = (elapsed / period + this.phase) % 1;
    const radial = 1.08 - progress * 0.66;
    const entry = this.entryPoint(size);
    const fade = Math.min(1, progress / 0.12) * Math.min(1, (1 - progress) / 0.18);
    const turn = this.phase * 2 * Math.PI;
    const x = size.width * 0.5 + (entry.x - size.width * 0.5) * radial;
    const y = size.height * 0.5 + (entry.y - size.height * 0.5) * radial;
    const visibility = 1 + (this.edgeVisibility(x, y, size) - 1) * quietness;
    return {
      x,
      y,
      side: Math.min(size.width, size.height) * (0.034 + this.depth * 0.09) * (0.72 + progress * 0.6),
      rotation: Math.sin(turn) * 0.12 + Math.sin(elapsed * 0.08 + turn) * 0.06,
      opacity: (0.075 + this.depth * 0.13) * fade * visibility,
    };
  }

  private edgeVisibility(x: number, y: number, size: Size): number {
    const distance = Math.max(Math.abs(x / size.width - 0.5), Math.abs(y / size.height - 0.5)) * 2;
    return Math.max(0, Math.min(1, (distance - 0.7) / 0.22)) * 0.35;
  }

  private entryPoint({ width, height }: Size): { x: number; y: number } {
    const perimeter = 2 * (width + height);
    const distance = ((this.slot + 0.5) / motifCount) * perimeter;
    if (distance < width) {
      return { x: distance, y: 0 };
    }
    if (distance < width + height) {
      return { x: width, y: distance - width };
    }
    if (distance < 2 * width + height) {
      return { x: 2 * width + height - distance, y: height };
    }
    return { x: 0, y: perimeter - distance };
  }
}
