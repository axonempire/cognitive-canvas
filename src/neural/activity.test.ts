import { describe, expect, it } from "vitest";
import { createActivity, SIGNAL_SPEED, STATE_SIZE } from "./activity";
import type { Connectome } from "./connectome";

const FAR_AWAY = { x: -9999, y: -9999 };
const FRAME = 1 / 60;
/** Never fires spontaneously, and makes every input its strongest. */
const quiet = () => 0.999;

const cellAt = (x: number, y = 0) => ({ x, y, radius: 9, depth: 0 });
const network = (cells: Connectome["cells"], synapses: Connectome["synapses"]): Connectome =>
  ({ cells, neurites: [], synapses });

const run = (activity: ReturnType<typeof createActivity>, seconds: number, cursor = FAR_AWAY) => {
  for (let i = 0; i < Math.round(seconds / FRAME); i++) activity.step(FRAME, cursor);
};
const sinceFired = (activity: ReturnType<typeof createActivity>, cell: number) => activity.state[cell * STATE_SIZE];
const hasFired = (activity: ReturnType<typeof createActivity>, cell: number) => sinceFired(activity, cell) < 100;

describe("createActivity", () => {
  it("stays silent without a stimulus", () => {
    const activity = createActivity(network([cellAt(0), cellAt(200)], [{ from: 0, to: 1, distance: 230 }]), quiet);
    run(activity, 5);
    expect(hasFired(activity, 0)).toBe(false);
  });

  it("needs inputs from two cells together to fire a third, when the light arrives", () => {
    const cells = [cellAt(0), cellAt(400), cellAt(200, 300)];
    const synapses = [{ from: 0, to: 2, distance: SIGNAL_SPEED }, { from: 1, to: 2, distance: SIGNAL_SPEED }];

    const one = createActivity(network(cells, synapses), quiet);
    one.fireAround(cells[0], 10);
    run(one, 2);
    expect(hasFired(one, 2)).toBe(false);

    const both = createActivity(network(cells, synapses), quiet);
    both.fireAround(cells[0], 10);
    both.fireAround(cells[1], 10);
    run(both, 0.9);
    expect(hasFired(both, 2)).toBe(false);
    run(both, 0.2);
    expect(hasFired(both, 2)).toBe(true);
  });

  it("does not restart a cell while its signals are still visible", () => {
    const activity = createActivity(network([cellAt(0), cellAt(400)], [{ from: 0, to: 1, distance: 460 }]), quiet);
    const fireOften = (seconds: number) => {
      let firings = 0;
      for (let t = 0; t < seconds; t += FRAME) {
        activity.fireAround({ x: 0, y: 0 }, 10);
        activity.step(FRAME, FAR_AWAY);
        if (sinceFired(activity, 0) <= FRAME * 1.5) firings++;
      }
      return firings;
    };
    expect(fireOften(0.5)).toBe(1);
    // Two at once at most: a third would cut the first one short on screen.
    expect(fireOften(1)).toBeLessThanOrEqual(1);
  });

  it("fires the cells nearest to a pulse, closest first", () => {
    const cells = Array.from({ length: 12 }, (_, i) => cellAt(100 * i));
    const activity = createActivity(network(cells, cells.map((_, from) => ({ from, to: 0, distance: 5000 }))), quiet);
    activity.pulse({ left: -10, right: 0, top: -5, bottom: 5 });
    run(activity, 2);
    const fired = cells.map((_, i) => i).filter(i => hasFired(activity, i));
    expect(fired).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(sinceFired(activity, 0)).toBeGreaterThan(sinceFired(activity, 7));
  });

  it("fires a cell the cursor rests on, whatever the frame rate", () => {
    for (const frame of [1 / 30, 1 / 120]) {
      const activity = createActivity(network([cellAt(0), cellAt(300)], [{ from: 0, to: 1, distance: 300 }]), quiet);
      let waited = 0;
      while (!hasFired(activity, 0) && waited < 5) {
        activity.step(frame, { x: 0, y: 0 });
        waited += frame;
      }
      expect(waited).toBeGreaterThan(0.5);
      expect(waited).toBeLessThan(1.8);
    }
  });
});
