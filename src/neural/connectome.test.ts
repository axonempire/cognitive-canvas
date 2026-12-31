import { describe, expect, it } from "vitest";
import { growConnectome, MAX_CELLS, type Neurite } from "./connectome";

/** Repeatable randomness (mulberry32), so a failure can be reproduced from its seed. */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const SCREENS = [[390, 844], [1676, 865], [3840, 2160]] as const;
const first = ({ points }: Neurite) => points[0];
const last = ({ points }: Neurite) => points[points.length - 1];

describe.each(SCREENS)("growConnectome at %i×%i", (width, height) => {
  const { cells, neurites, synapses } = growConnectome(width, height, seeded(7));

  it("stays within what the renderer can draw", () => {
    expect(cells.length).toBeGreaterThan(20);
    expect(cells.length).toBeLessThanOrEqual(MAX_CELLS);
    const values = neurites.flatMap(({ points }) => points.flatMap(p => [p.x, p.y, p.halfWidth, p.distance]));
    expect(values.every(Number.isFinite)).toBe(true);
  });

  it("orders cells from the deepest to the nearest", () => {
    const depths = cells.map(({ depth }) => depth);
    expect(depths).toEqual([...depths].sort((a, b) => b - a));
  });

  it("ends every connection on the soma it wakes up", () => {
    const inputs = neurites.filter(({ kind }) => kind === "input");
    expect(inputs).toHaveLength(synapses.length);
    inputs.forEach((input, i) => {
      const { from, to, distance } = synapses[i];
      expect(input.cell).toBe(from);
      expect(last(input).x).toBeCloseTo(cells[to].x);
      expect(last(input).y).toBeCloseTo(cells[to].y);
      expect(last(input).distance).toBeCloseTo(distance);
    });
  });

  it("carries each signal from axon to dendrite without a gap", () => {
    neurites.forEach((input, i) => {
      if (input.kind !== "input") return;
      const collateral = neurites[i - 1];
      expect(collateral.kind).toBe("axon");
      expect(first(input).x).toBeCloseTo(last(collateral).x);
      expect(first(input).y).toBeCloseTo(last(collateral).y);
      expect(first(input).distance).toBeCloseTo(last(collateral).distance);
    });
  });

  it("only moves signals forward along a fibre", () => {
    for (const { points } of neurites) {
      for (let i = 1; i < points.length; i++) {
        expect(points[i].distance).toBeGreaterThanOrEqual(points[i - 1].distance);
      }
    }
  });

  it("connects most cells", () => {
    const connected = new Set(synapses.flatMap(({ from, to }) => [from, to]));
    expect(connected.size / cells.length).toBeGreaterThan(0.8);
  });
});
