import { describe, expect, it } from 'vitest';
import { AmbientMotif } from '../src/scripts/motion/ambientMotif';
import { bob, eyelids, hop, spinAngle, squareFill, wave } from '../src/scripts/motion/logoMotion';
import frames from './fixtures/swift-frames.json';

function expectClose(actual: number[], expected: number[]): void {
  expect(actual).toHaveLength(expected.length);
  actual.forEach((value, index) => expect(value).toBeCloseTo(expected[index], 4));
}

describe('logo motion matches the Swift app', () => {
  it.each(frames.logo)('at $time s', (frame) => {
    const { time } = frame;
    expectClose([bob(time), spinAngle(time), hop(time)], [frame.bob, frame.angle, frame.hop]);
    const lids = eyelids(time);
    expect(lids).toHaveLength(frame.lids.length);
    lids.forEach((lid, index) => expectClose([lid.x, lid.y, lid.width, lid.height], frame.lids[index]));
    const fill = squareFill(time);
    expectClose([fill.x, fill.y, fill.width, fill.height], frame.fill);
    frame.waves.forEach((expected, index) => {
      const { startX, endX, baseY, controlX, controlY, opacity } = wave(time, index);
      expectClose([startX, baseY, controlX, controlY, endX, baseY], expected.points);
      expect(opacity).toBeCloseTo(expected.opacity, 6);
    });
  });
});

describe('ambient symbols match the Swift app', () => {
  it.each(frames.ambient)('$width x $height, quiet $quiet, at $time s', ({ width, height, quiet, time, motifs }) => {
    AmbientMotif.all.forEach((motif, index) => {
      const { x, y, side, rotation, opacity } = motif.frame(time, { width, height }, quiet ? 1 : 0);
      expectClose([motif.kind, x, y, side, rotation, opacity], motifs[index]);
    });
  });
});
