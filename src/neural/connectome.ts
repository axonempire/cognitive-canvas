// Grows the network: where the cells sit, how their neurites branch, and which axon meets which dendrite.
// Pure data in CSS pixels. `activity.ts` runs signals over it and `renderer.ts` draws it.

export interface Cell {
  x: number;
  y: number;
  radius: number;
  /** 0 is in focus, 1 is deep in the tissue: smaller, dimmer and blurred. */
  depth: number;
}

export interface NeuritePoint {
  x: number;
  y: number;
  halfWidth: number;
  /** How far a signal has travelled from the firing soma when it gets here. */
  distance: number;
}

export interface Neurite {
  /** The cell whose firing lights this neurite up. */
  cell: number;
  /** An `input` retraces the target's dendrite from a synapse to its soma. It shows only while a signal passes. */
  kind: "axon" | "dendrite" | "input";
  points: NeuritePoint[];
}

export interface Synapse {
  from: number;
  to: number;
  /** Full signal path, from the soma of `from` to the soma of `to`. */
  distance: number;
}

export interface Connectome {
  /** Ordered from the deepest to the nearest, which is also the drawing order. */
  cells: Cell[];
  neurites: Neurite[];
  synapses: Synapse[];
}

type Random = () => number;
type Point = { x: number; y: number };
type Branch = { points: NeuritePoint[]; parent: Branch | null };

const AREA_PER_CELL = 19500;
const MIN_CELLS = 26;
/** The renderer sizes a shader array with this. */
export const MAX_CELLS = 110;
/** The tissue continues past the screen, so fibres run off the edges instead of stopping before them. */
const MARGIN = 90;
const FOCUSED_SHARE = 0.5;

const STEP = 4;
/** Forks from soma to tip. Deep cells are too blurred for the last one to show. */
const branchOrders = (depth: number) => (depth < 0.4 ? 3 : 2);
const MIN_HALF_WIDTH = 0.36;

const AXON_REACH = { min: 110, max: 440 };
const MAX_TARGETS = 3;
const MAX_TARGET_SPREAD = 1.3;
const MAX_DEPTH_GAP = 0.3;

const distanceBetween = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const directionTo = (a: Point, b: Point) => Math.atan2(b.y - a.y, b.x - a.x);
const turnBetween = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const scaleAt = (depth: number) => 1 - 0.5 * depth;

export const growConnectome = (width: number, height: number, random: Random = Math.random): Connectome => {
  const between = (min: number, max: number) => min + random() * (max - min);
  const cells = placeCells(width, height, between);
  const arbors = cells.map(cell => growArbor(cell, between));

  const neurites: Neurite[] = arbors.flatMap((branches, cell) =>
    branches.map(({ points }): Neurite => ({ cell, kind: "dendrite", points }))
  );
  const synapses: Synapse[] = [];
  const inputCounts = cells.map(() => 0);

  cells.forEach((cell, from) => {
    const targets = chooseTargets(cells, from, inputCounts);
    if (targets.length === 0) return;

    const trunk = growTrunk(cell, targets.map(to => cells[to]), between);
    neurites.push({ cell: from, kind: "axon", points: trunk });

    for (const to of targets) {
      const contact = chooseContact(arbors[to], cells[to], trunk[trunk.length - 1], between);
      if (!contact) continue;
      inputCounts[to]++;
      const collateral = growCollateral(trunk, contact.point, scaleAt(cell.depth), between);
      const input = retrace(contact.path, collateral[collateral.length - 1].distance);
      neurites.push({ cell: from, kind: "axon", points: collateral }, { cell: from, kind: "input", points: input });
      synapses.push({ from, to, distance: input[input.length - 1].distance });
    }
  });

  return { cells, neurites, synapses };
};

type Between = (min: number, max: number) => number;

/** Best-candidate sampling: evenly spread like real tissue, with none of the rows a grid would show. */
const placeCells = (width: number, height: number, between: Between): Cell[] => {
  const area = (width + 2 * MARGIN) * (height + 2 * MARGIN);
  const count = Math.round(Math.min(MAX_CELLS, Math.max(MIN_CELLS, area / AREA_PER_CELL)));
  const cells: Cell[] = [];

  for (let i = 0; i < count; i++) {
    const depth = i < count * FOCUSED_SHARE ? between(0, 0.25) : between(0.45, 1);
    let best: Point = { x: 0, y: 0 };
    let bestGap = -1;
    for (let attempt = 0; attempt < 14; attempt++) {
      const candidate = { x: between(-MARGIN, width + MARGIN), y: between(-MARGIN, height + MARGIN) };
      // Cells at another depth may sit closer: they are in front or behind, not beside.
      const gap = Math.min(
        Infinity,
        ...cells.map(cell => distanceBetween(cell, candidate) * (1 + 0.9 * Math.abs(cell.depth - depth)))
      );
      if (gap > bestGap) {
        best = candidate;
        bestGap = gap;
      }
    }
    cells.push({ ...best, depth, radius: between(7.5, 11.5) * scaleAt(depth) });
  }
  return cells.sort((a, b) => b.depth - a.depth);
};

/** Neurites are thick where they leave the soma, which gives the cell its star shape. */
const flare = (cell: Cell, halfWidth: number, distance: number, amount: number) =>
  halfWidth + cell.radius * amount * Math.exp(-distance / (cell.radius * 0.8));

const growArbor = (cell: Cell, between: Between): Branch[] => {
  const scale = scaleAt(cell.depth);
  const lastOrder = branchOrders(cell.depth);
  const branches: Branch[] = [];

  const grow = (
    parent: Branch | null, from: NeuritePoint, heading: number, aim: number,
    halfWidth: number, length: number, order: number
  ) => {
    const branch: Branch = { points: [from], parent };
    branches.push(branch);
    const steps = Math.max(3, Math.round(length / STEP));
    let { x, y, distance } = from;
    let wander = 0;

    for (let i = 1; i <= steps; i++) {
      // Leaves in its parent's direction and eases into its own, so forks have no elbows.
      wander = wander * 0.9 + between(-0.07, 0.07);
      heading += turnBetween(heading, aim) * 0.16 + wander;
      x += Math.cos(heading) * STEP;
      y += Math.sin(heading) * STEP;
      distance += STEP;
      const tapered = Math.max(MIN_HALF_WIDTH * scale, halfWidth * lerp(1, 0.74, i / steps));
      branch.points.push({
        x, y, distance,
        halfWidth: order === 0 ? flare(cell, tapered, distance, 0.8) : tapered,
      });
    }

    const tip = branch.points[branch.points.length - 1];
    if (order === lastOrder || (order > 0 && between(0, 1) < 0.22)) {
      tip.halfWidth *= 0.3;
      return;
    }
    // Rall's law: the 3/2 powers of the two daughters' widths add up to the parent's.
    const share = between(0.38, 0.62);
    const spread = between(0.55, 1.05);
    const endWidth = halfWidth * 0.74;
    for (const [part, side] of [[share, 1], [1 - share, -1]] as const) {
      grow(
        branch, tip, heading, heading + side * spread * (1 - part),
        endWidth * part ** (2 / 3), length * between(0.55, 1.25), order + 1
      );
    }
  };

  const primaries = Math.round(between(4.6, 7.4));
  const first = between(0, Math.PI * 2);
  for (let i = 0; i < primaries; i++) {
    const heading = first + ((i + between(-0.25, 0.25)) / primaries) * Math.PI * 2;
    const root = { x: cell.x, y: cell.y, distance: 0, halfWidth: cell.radius * 0.8 };
    grow(null, root, heading, heading + between(-0.3, 0.3), between(1.5, 2.1) * scale, between(30, 54) * scale, 0);
  }
  return branches;
};

/** Nearby cells at a similar depth, roughly in one direction, favouring those with few inputs. */
const chooseTargets = (cells: Cell[], from: number, inputCounts: number[]): number[] => {
  const cell = cells[from];
  const candidates = cells
    .map((other, index) => ({ index, distance: distanceBetween(cell, other), depth: other.depth }))
    .filter(({ index, distance, depth }) =>
      index !== from &&
      distance > AXON_REACH.min && distance < AXON_REACH.max &&
      Math.abs(depth - cell.depth) < MAX_DEPTH_GAP
    )
    .sort((a, b) => a.distance + inputCounts[a.index] * 70 - (b.distance + inputCounts[b.index] * 70))
    .map(({ index }) => index);

  if (candidates.length === 0) return [];
  const lead = directionTo(cell, cells[candidates[0]]);
  return candidates
    .filter(index => Math.abs(turnBetween(lead, directionTo(cell, cells[index]))) < MAX_TARGET_SPREAD)
    .slice(0, MAX_TARGETS);
};

const growTrunk = (cell: Cell, targets: Cell[], between: Between): NeuritePoint[] => {
  const scale = scaleAt(cell.depth);
  const headings = targets.map(target => directionTo(cell, target));
  const aim = headings[0] + headings.reduce((sum, h) => sum + turnBetween(headings[0], h), 0) / headings.length;
  const length = Math.min(...targets.map(target => distanceBetween(cell, target))) * between(0.24, 0.36);

  const points: NeuritePoint[] = [{ x: cell.x, y: cell.y, distance: 0, halfWidth: cell.radius * 0.45 }];
  let heading = aim + between(-0.35, 0.35);
  let wander = 0;
  let { x, y } = cell;
  for (let distance = STEP; distance <= length; distance += STEP) {
    wander = wander * 0.9 + between(-0.02, 0.02);
    heading += turnBetween(heading, aim) * 0.06 + wander;
    x += Math.cos(heading) * STEP;
    y += Math.sin(heading) * STEP;
    points.push({ x, y, distance, halfWidth: flare(cell, 0.95 * scale, distance, 0.42) });
  }
  return points;
};

/** Where an axon lands: a point partway out on the target's arbor, on the side the axon comes from. */
const chooseContact = (arbor: Branch[], target: Cell, from: Point, between: Between) => {
  let best: { point: NeuritePoint; path: NeuritePoint[] } | null = null;
  let bestScore = Infinity;
  for (const branch of arbor) {
    const index = Math.floor(between(0.3, 0.95) * (branch.points.length - 1));
    const point = branch.points[index];
    if (point.distance < target.radius * 3.5) continue;
    const score = distanceBetween(point, from) * between(0.85, 1.25);
    if (score >= bestScore) continue;
    bestScore = score;

    const path = branch.points.slice(0, index + 1).reverse();
    for (let parent = branch.parent; parent; parent = parent.parent) {
      path.push(...parent.points.slice(0, -1).reverse());
    }
    best = { point, path };
  }
  return best;
};

/** A wandering curve from the trunk's end to the contact, beaded with boutons on the way in. */
const growCollateral = (trunk: NeuritePoint[], contact: Point, scale: number, between: Between): NeuritePoint[] => {
  const start = trunk[trunk.length - 1];
  const beforeStart = trunk[Math.max(0, trunk.length - 3)];
  const reach = distanceBetween(start, contact);
  const leaving = directionTo(beforeStart, start);
  const arriving = directionTo(start, contact) + between(-0.7, 0.7);
  const across = directionTo(start, contact) + Math.PI / 2;
  const waves = [1, 2, 3].map(n => ({ n, phase: between(0, Math.PI * 2), size: (between(0.3, 1) * reach * 0.045) / n }));

  const samples = Math.max(8, Math.ceil(reach / 2.5));
  const points: NeuritePoint[] = [];
  let distance = start.distance;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const [t2, t3] = [t * t, t * t * t];
    const [h0, h1] = [2 * t3 - 3 * t2 + 1, 3 * t2 - 2 * t3];
    const pull = { out: (t3 - 2 * t2 + t) * reach * 0.9, in: (t3 - t2) * reach * 0.8 };
    const sway = Math.sin(Math.PI * t) ** 2 *
      waves.reduce((sum, wave) => sum + wave.size * Math.sin(wave.n * 2 * Math.PI * t + wave.phase), 0);
    const x = h0 * start.x + h1 * contact.x +
      pull.out * Math.cos(leaving) + pull.in * Math.cos(arriving) + sway * Math.cos(across);
    const y = h0 * start.y + h1 * contact.y +
      pull.out * Math.sin(leaving) + pull.in * Math.sin(arriving) + sway * Math.sin(across);
    if (i > 0) distance += distanceBetween(points[i - 1], { x, y });
    points.push({ x, y, distance, halfWidth: lerp(0.85, 0.5, t) * scale });
  }

  const end = distance;
  const beads = [{ at: end - 2.4 * scale, size: 1.9 }];
  for (let at = end - between(26, 44); at > lerp(start.distance, end, 0.35); at -= between(26, 52)) {
    beads.push({ at, size: between(0.6, 1.1) });
  }
  for (const point of points) {
    for (const { at, size } of beads) {
      point.halfWidth += size * scale * Math.exp(-(((point.distance - at) / (2.6 * scale)) ** 2));
    }
  }
  points[points.length - 1].halfWidth = 0.3 * scale;
  return points;
};

/** The way in: the same dendrite points, measured onward from the synapse. */
const retrace = (path: NeuritePoint[], startDistance: number): NeuritePoint[] => {
  const contactDistance = path[0].distance;
  return path.map(point => ({ ...point, distance: startDistance + contactDistance - point.distance }));
};
