// Runs signals over a connectome: which cell fires when, and whom that wakes up.
// Everything is in seconds, so it plays at the same speed on every display.
import type { Connectome } from "./connectome";

/** Pixels per second. The renderer uses it too, so what you see arrive is what makes the next cell fire. */
export const SIGNAL_SPEED = 230;
/** Values per cell in `Activity.state`: seconds since the last two firings, warmth from the cursor, potential. */
export const STATE_SIZE = 4;

const LONG_AGO = 1e3;
/** A signal's glow has faded this long after it passes. */
const FADE_SECONDS = 1.6;
const MIN_FIRING_GAP = 0.9;

const SPONTANEOUS_RATE = 0.03; // firings per cell per second
const INPUT_STRENGTH = { min: 0.42, max: 0.62 }; // a cell fires at 1, so it takes two or three inputs together
const LEAK_SECONDS = 1.1;

const CURSOR_RADIUS = 130;
const CURSOR_DRIVE = 1.5;
const CURSOR_EASE = 5;

const PULSE_CELLS = 8;
const PULSE_SPREAD = 500; // pixels per second

type Point = { x: number; y: number };
type Box = { left: number; right: number; top: number; bottom: number };
type Scheduled = { cell: number; at: number };

export interface Activity {
  readonly state: Float32Array;
  step(seconds: number, cursor: Point): void;
  /** Fires every cell within `radius`. */
  fireAround(point: Point, radius: number): void;
  /** Fires the cells nearest to a page element, spreading outward from it. */
  pulse(source: Box): void;
}

export const createActivity = ({ cells, synapses }: Connectome, random: () => number = Math.random): Activity => {
  const outgoing = cells.map((_, from) => synapses.filter(synapse => synapse.from === from));
  const connected = cells.flatMap((_, cell) => (outgoing[cell].length > 0 ? [cell] : []));
  /** How long one firing stays visible anywhere along the cell's paths. */
  const span = outgoing.map(paths =>
    FADE_SECONDS + Math.max(0, ...paths.map(({ distance }) => distance)) / SIGNAL_SPEED
  );

  let clock = 0;
  // Two firings can be under way at once: a new signal may leave while the last one is still arriving.
  const lastFired = cells.map(() => -LONG_AGO);
  const previouslyFired = cells.map(() => -LONG_AGO);
  const potential = cells.map(() => 0);
  const warmth = cells.map(() => 0);
  let arrivals: Scheduled[] = [];
  let planned: Scheduled[] = [];
  const state = new Float32Array(cells.length * STATE_SIZE);

  const canFire = (cell: number) =>
    clock - lastFired[cell] > MIN_FIRING_GAP && clock - previouslyFired[cell] > span[cell];

  const fire = (cell: number) => {
    if (!canFire(cell)) return;
    previouslyFired[cell] = lastFired[cell];
    lastFired[cell] = clock;
    potential[cell] = 0;
    for (const { to, distance } of outgoing[cell]) arrivals.push({ cell: to, at: clock + distance / SIGNAL_SPEED });
  };

  const takeDue = (queue: Scheduled[], handle: (cell: number) => void) => {
    const due = queue.filter(({ at }) => at <= clock);
    if (due.length === 0) return queue;
    due.forEach(({ cell }) => handle(cell));
    return queue.filter(({ at }) => at > clock);
  };

  const writeState = () => {
    cells.forEach((_, cell) => {
      state.set(
        [clock - lastFired[cell], clock - previouslyFired[cell], warmth[cell], Math.min(1, potential[cell])],
        cell * STATE_SIZE
      );
    });
  };
  writeState();

  return {
    state,

    step(seconds, cursor) {
      clock += seconds;
      const leak = Math.exp(-seconds / LEAK_SECONDS);
      const ease = 1 - Math.exp(-seconds * CURSOR_EASE);

      cells.forEach((cell, index) => {
        const closeness = Math.max(0, 1 - Math.hypot(cell.x - cursor.x, cell.y - cursor.y) / CURSOR_RADIUS);
        warmth[index] += (closeness - warmth[index]) * ease;
        potential[index] = potential[index] * leak + closeness * CURSOR_DRIVE * seconds;
      });

      arrivals = takeDue(arrivals, cell => {
        potential[cell] += INPUT_STRENGTH.min + random() * (INPUT_STRENGTH.max - INPUT_STRENGTH.min);
      });
      planned = takeDue(planned, fire);

      potential.forEach((value, cell) => {
        if (value >= 1) fire(cell);
      });
      if (random() < SPONTANEOUS_RATE * connected.length * seconds) {
        fire(connected[Math.floor(random() * connected.length)]);
      }
      writeState();
    },

    fireAround(point, radius) {
      cells.forEach((cell, index) => {
        if (Math.hypot(cell.x - point.x, cell.y - point.y) < radius) fire(index);
      });
    },

    pulse(source) {
      const nearest = connected
        .filter(canFire)
        .map(cell => {
          const { x, y } = cells[cell];
          const dx = x - Math.min(source.right, Math.max(source.left, x));
          const dy = y - Math.min(source.bottom, Math.max(source.top, y));
          return { cell, distance: Math.hypot(dx, dy) };
        })
        .sort((a, b) => a.distance - b.distance)
        .slice(0, PULSE_CELLS);
      planned.push(...nearest.map(({ cell, distance }) => ({ cell, at: clock + distance / PULSE_SPREAD })));
    },
  };
};
