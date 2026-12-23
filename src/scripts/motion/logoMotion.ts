export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Wave {
  startX: number;
  endX: number;
  baseY: number;
  controlX: number;
  controlY: number;
  opacity: number;
}

export const artwork = { width: 2044, height: 1215 };
export const signalRect: Rect = { x: 0, y: 0, width: artwork.width * 0.262, height: artwork.height * 0.186 };
export const crossRect: Rect = {
  x: artwork.width * 0.529,
  y: artwork.height * 0.136,
  width: artwork.width * 0.239,
  height: artwork.height * 0.407,
};
export const crossPivot = { x: artwork.width * 0.6485, y: artwork.height * 0.3395 };
export const waveLineWidth = artwork.height * 0.035;
export const waveCount = 3;

const eyes: Rect[] = [
  { x: 659, y: 307, width: 68, height: 177 },
  { x: 816, y: 307, width: 68, height: 177 },
];
const square: Rect = { x: 1691, y: 266, width: 290, height: 290 };

const wavePeriod = 3.6;
const blinkPeriod = 6.24;
const blinkStarts = [3.4, 3.86];
const fillPeriod = 6.4;
const spinPeriod = 5.4;
const spinStart = 3.4;
const spinDuration = 1.2;

export function smooth(value: number): number {
  const progress = Math.min(1, Math.max(0, value));
  return progress * progress * (3 - 2 * progress);
}

function blink(time: number): number {
  if (time < 0 || time >= 0.28) {
    return 0;
  }
  return (time < 0.1 ? smooth(time / 0.1) : 1 - smooth((time - 0.1) / 0.18)) * 0.94;
}

export function bob(elapsed: number): number {
  return (Math.sin((elapsed * Math.PI) / 3.2) * artwork.height) / 120;
}

export function wave(elapsed: number, index: number): Wave {
  const progress = (elapsed / wavePeriod + index / waveCount) % 1;
  const centre = artwork.width * 0.13;
  const spread = artwork.width * (0.04 + 0.105 * progress);
  const crest = artwork.height * (0.16 - 0.24 * progress);
  const bend = artwork.height * (0.025 + 0.045 * progress);
  return {
    startX: centre - spread,
    endX: centre + spread,
    baseY: crest + bend,
    controlX: centre,
    controlY: crest - bend,
    opacity: Math.max(0, Math.sin(Math.PI * progress)) ** 0.8 * 0.85,
  };
}

export function eyelids(elapsed: number): Rect[] {
  const time = elapsed % blinkPeriod;
  const closure = Math.max(...blinkStarts.map((start) => blink(time - start)));
  return eyes.flatMap((eye) => {
    const height = (eye.height * closure) / 2;
    return [
      { ...eye, height },
      { ...eye, y: eye.y + eye.height - height, height },
    ];
  });
}

export function squareFill(elapsed: number): Rect {
  const height = (square.height * (1 - Math.cos((elapsed * 2 * Math.PI) / fillPeriod))) / 2;
  return { ...square, y: square.y + square.height - height, height };
}

export function spinAngle(elapsed: number): number {
  const time = elapsed % spinPeriod;
  if (time < spinStart) {
    return Math.sin((time * Math.PI) / 1.7) * 5;
  }
  return smooth((time - spinStart) / spinDuration) * 360;
}

export function hop(elapsed: number): number {
  const time = elapsed % spinPeriod;
  if (time < spinStart || time > spinStart + spinDuration) {
    return 0;
  }
  return (-Math.sin(((time - spinStart) / spinDuration) * Math.PI) * artwork.height * 7) / 120;
}
