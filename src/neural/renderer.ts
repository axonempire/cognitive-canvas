// Draws a connectome with WebGL: glowing substrate, a halo under each cell, floating embers, then the fibres.
// The network is uploaded once. Each frame sends only the time and a few numbers per cell, and the
// shaders work out how lit every point of every fibre is.
import { SIGNAL_SPEED, STATE_SIZE } from "./activity";
import { MAX_CELLS, type Connectome, type NeuritePoint } from "./connectome";

export interface Frame {
  seconds: number;
  /** Time for everything that moves. It stands still for people who prefer reduced motion. */
  driftSeconds: number;
  state: Float32Array;
  /** Where text is, in CSS pixels. At most `MAX_CALM_AREAS`. */
  calmAreas: { left: number; top: number; right: number; bottom: number }[];
}

export interface Renderer {
  resize(width: number, height: number, pixelRatio: number): void;
  draw(frame: Frame): void;
  dispose(): void;
}

export const MAX_CALM_AREAS = 8;

const NOISE_SIZE = 256;
const EMBER_COUNT = 64;
const SOMA_SIDES = 36;
/** How far light spreads around an active fibre, in CSS pixels. */
const GLOW_REACH = 13;

// Position in CSS pixels to clip space, after the slow drift of the whole tissue. The drift depends only on
// where a point is, never on its cell, so an axon and the dendrite it touches always move together.
const TISSUE_GLSL = `
  uniform vec2 uSize;
  uniform float uTime;
  uniform vec4 uCells[${MAX_CELLS}];
  uniform vec4 uCalm[${MAX_CALM_AREAS}]; // left, top, right, bottom
  uniform int uCalmCount;

  vec2 breathe(vec2 p) {
    return p + 2.4 * vec2(
      sin(p.y * 0.006 + uTime * 0.33) + 0.5 * sin(p.x * 0.010 - uTime * 0.21),
      cos(p.x * 0.007 + uTime * 0.27) + 0.5 * cos(p.y * 0.011 + uTime * 0.18)
    );
  }
  // 1 behind text, easing to 0 around it.
  float calmAt(vec2 p) {
    float calm = 0.0;
    for (int i = 0; i < uCalmCount; i++) {
      vec2 outside = max(max(uCalm[i].xy - p, p - uCalm[i].zw), 0.0);
      calm = max(calm, 1.0 - smoothstep(4.0, 80.0, length(outside)));
    }
    return calm;
  }
  vec4 toClip(vec2 p) {
    return vec4(p.x / uSize.x * 2.0 - 1.0, 1.0 - p.y / uSize.y * 2.0, 0.0, 1.0);
  }
`;

const SUBSTRATE_VERTEX = `#version 300 es
  out vec2 vUv;
  void main() {
    vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0;
    gl_Position = vec4(vUv * 2.0 - 1.0, 0.0, 1.0);
  }
`;

// The glowing tissue at a place on the screen, from (0, 0) to (1, 1). Fibres use it too, to blend in.
const SUBSTRATE_GLSL = `
  uniform vec2 uSize;
  uniform float uTime;
  uniform float uClock;
  uniform sampler2D uNoise;

  const vec3 DEEP = vec3(0.052, 0.025, 0.014);
  const vec3 WARM = vec3(0.190, 0.081, 0.024);
  const vec3 EMBER = vec3(0.130, 0.050, 0.006);

  vec3 substrateAt(vec2 uv) {
    // Two slow layers of noise, one bending the other: clouds that change shape instead of sliding by.
    vec2 p = uv * uSize / 1100.0;
    float broad = texture(uNoise, p * 0.45 + uTime * vec2(0.0016, 0.0011)).r;
    float fine = texture(uNoise, p * 0.95 + broad * 0.22 - uTime * vec2(0.0013, -0.0009)).r;
    float cloud = smoothstep(0.25, 0.85, broad * 0.6 + fine * 0.4);

    // The warmest places swell and fade like coals, each in its own time.
    float breath = 0.65 + 0.35 * sin(uClock * 0.5 + fine * 16.0);
    vec3 tissue = mix(DEEP, WARM, cloud) + EMBER * smoothstep(0.45, 1.0, cloud) * breath;

    float edge = length((uv - 0.5) * vec2(1.05, 0.95));
    return tissue * (1.0 - 0.5 * smoothstep(0.3, 0.85, edge));
  }
`;

const SUBSTRATE_FRAGMENT = `#version 300 es
  precision highp float;
  ${SUBSTRATE_GLSL}
  in vec2 vUv;
  out vec4 color;
  void main() {
    // A dark gradient has few distinct shades. This noise hides the steps between them.
    float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
    color = vec4(substrateAt(vUv) + dither / 255.0, 1.0);
  }
`;

const HALO_VERTEX = `#version 300 es
  precision highp float;
  ${TISSUE_GLSL}
  uniform vec3 uPlaces[${MAX_CELLS}]; // x, y, depth
  out vec2 vOffset;
  out float vHeat;

  float warm(float age) {
    return smoothstep(0.0, 0.4, age) * exp(-age / 1.3);
  }
  void main() {
    vec4 cell = uCells[gl_InstanceID];
    vec3 place = uPlaces[gl_InstanceID];
    vOffset = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
    vHeat = (0.20 + 1.00 * min(1.0, warm(cell.x) + warm(cell.y)) + 0.5 * cell.z + 0.18 * cell.w)
      * (1.0 - 0.6 * place.z);
    gl_Position = toClip(breathe(place.xy) + vOffset * mix(190.0, 120.0, place.z));
  }
`;

const HALO_FRAGMENT = `#version 300 es
  precision highp float;
  in vec2 vOffset;
  in float vHeat;
  out vec4 color;
  void main() {
    float d = dot(vOffset, vOffset);
    float falloff = exp(-d * 4.5) * (1.0 - smoothstep(0.7, 1.0, d));
    color = vec4(vec3(0.190, 0.078, 0.024) * vHeat * falloff, 0.0);
  }
`;

// Sparks that rise slowly and glimmer. Each one's place and rhythm come from its index alone.
const EMBER_VERTEX = `#version 300 es
  precision highp float;
  ${TISSUE_GLSL}
  uniform float uClock;
  uniform float uPixel;
  out float vGlow;

  float random(float seed) {
    return fract(sin(float(gl_VertexID) * 12.9898 + seed * 78.233) * 43758.5453);
  }
  void main() {
    float nearness = random(1.0);
    vec2 area = uSize + 80.0;
    vec2 place = vec2(random(2.0), random(3.0)) * area;
    place.y -= uTime * mix(3.0, 11.0, nearness);
    place.x += 16.0 * sin(uTime * mix(0.15, 0.4, random(4.0)) + random(5.0) * 6.283);
    place = mod(place, area) - 40.0;
    float glimmer = 0.5 + 0.5 * sin(uClock * mix(0.4, 1.3, random(6.0)) + random(7.0) * 6.283);
    vGlow = mix(0.16, 0.5, nearness) * glimmer * glimmer * (1.0 - 0.8 * calmAt(place));
    gl_Position = toClip(place);
    gl_PointSize = mix(5.0, 17.0, nearness * nearness) / uPixel;
  }
`;

const EMBER_FRAGMENT = `#version 300 es
  precision highp float;
  in float vGlow;
  out vec4 color;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float falloff = exp(-d * d * 5.0) * (1.0 - smoothstep(0.7, 1.0, d));
    color = vec4(vec3(1.0, 0.44, 0.12) * vGlow * falloff, 0.0);
  }
`;

const FIBRE_VERTEX = `#version 300 es
  precision highp float;
  ${TISSUE_GLSL}
  uniform float uGlow;    // 0 draws the fibres, more draws the light around them
  uniform float uPixel;   // one device pixel, in CSS pixels
  layout(location = 0) in vec2 aPosition;
  layout(location = 1) in vec2 aNormal;
  layout(location = 2) in vec2 aEdge;    // half width, side
  layout(location = 3) in vec4 aSignal;  // cell, distance, gain, whether it shows at rest
  layout(location = 4) in float aDepth;
  out float vAcross;
  out float vHalfWidth;
  out float vFeather;
  out float vLit;
  out float vAtRest;
  out float vDepth;

  // Quick rise, slow fade: a comet with its tail towards the soma.
  float spike(float age) {
    return smoothstep(0.0, 0.10, age) * (0.80 * exp(-age / 0.24) + 0.20 * exp(-age / 0.7));
  }
  void main() {
    vec4 cell = uCells[int(aSignal.x)];
    float delay = aSignal.y / ${SIGNAL_SPEED.toFixed(1)};
    vLit = aSignal.z * min(1.0, 1.35 * (spike(cell.x - delay) + spike(cell.y - delay)));
    vHalfWidth = aEdge.x * (1.0 + 0.25 * vLit);

    // Behind text, fibres sink to the back of the tissue. A passing signal lifts them out a little.
    float calm = calmAt(aPosition) * (1.0 - 0.3 * vLit);
    vDepth = mix(aDepth, max(aDepth, 0.95), calm);
    // Somas are wide, and melt into the dendrites that leave them.
    vFeather = max(0.7 * uPixel + 1.7 * vDepth * vDepth, 0.4 * (aEdge.x - 4.0));
    vAtRest = aSignal.w;
    float reach = uGlow > 0.0 ? (vHalfWidth + uGlow) * step(0.004, vLit) : vHalfWidth + vFeather;
    vAcross = aEdge.y * reach;
    gl_Position = toClip(breathe(aPosition) + aNormal * vAcross);
  }
`;

const FIBRE_FRAGMENT = `#version 300 es
  precision highp float;
  ${SUBSTRATE_GLSL}
  uniform float uGlow;
  uniform float uPixel;
  in float vAcross;
  in float vHalfWidth;
  in float vFeather;
  in float vLit;
  in float vAtRest;
  in float vDepth;
  out vec4 color;

  const vec3 NEAR = vec3(0.400, 0.215, 0.108);
  const vec3 SIGNAL = vec3(1.000, 0.560, 0.180);
  const vec3 SIGNAL_CORE = vec3(1.000, 0.880, 0.640);

  void main() {
    float d = abs(vAcross);
    float dim = 1.0 - 0.65 * vDepth;
    if (uGlow > 0.0) {
      float falloff = exp(-pow(d / (uGlow * 0.42), 2.0));
      color = vec4(SIGNAL * vLit * dim * falloff * 0.20, 0.0);
      return;
    }
    float coverage = 1.0 - smoothstep(vHalfWidth - vFeather, vHalfWidth + vFeather, d);
    float rounded = sqrt(max(0.0, 1.0 - pow(d / (vHalfWidth + vFeather), 2.0)));
    // Deep fibres are only a shade lighter than the tissue around them, however brightly it glows.
    vec3 sunken = substrateAt(gl_FragCoord.xy * uPixel / uSize) * 1.32 + vec3(0.026, 0.012, 0.005);
    vec3 rest = mix(NEAR * (0.62 + 0.42 * rounded), sunken, smoothstep(0.0, 0.9, vDepth));
    // Somas bulge towards the viewer, so their middle catches more light.
    rest *= 1.0 + 0.28 * smoothstep(3.5, 9.0, vHalfWidth) * rounded * rounded;
    vec3 lit = mix(SIGNAL, SIGNAL_CORE, smoothstep(0.45, 1.0, vLit) * rounded) * dim;
    vec3 fibre = mix(rest, lit, smoothstep(0.0, 0.85, vLit));
    color = vec4(fibre, 1.0) * coverage * max(vAtRest, smoothstep(0.0, 0.35, vLit));
  }
`;

/** Returns null where WebGL 2 is missing. Throws if the graphics driver rejects a shader. */
export const createRenderer = (canvas: HTMLCanvasElement, connectome: Connectome): Renderer | null => {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false });
  if (!gl) return null;

  // The driver compiles the shaders while the noise and the mesh are made. Asking for a program sooner would wait for it.
  const compiling = [
    startProgram(gl, SUBSTRATE_VERTEX, SUBSTRATE_FRAGMENT),
    startProgram(gl, HALO_VERTEX, HALO_FRAGMENT),
    startProgram(gl, EMBER_VERTEX, EMBER_FRAGMENT),
    startProgram(gl, FIBRE_VERTEX, FIBRE_FRAGMENT),
  ];
  const noise = createNoiseTexture(gl);
  const mesh = uploadMesh(gl, buildMesh(connectome));
  const [substrate, halo, ember, fibre] = compiling.map(program => finishProgram(gl, program));
  const empty = gl.createVertexArray();

  const places = new Float32Array(connectome.cells.flatMap(({ x, y, depth }) => [x, y, depth]));
  gl.useProgram(halo.program);
  gl.uniform3fv(halo.at("uPlaces"), places);

  let size = { width: 1, height: 1, pixelRatio: 1 };
  gl.enable(gl.BLEND);
  // Colours carry their own coverage: alpha 1 covers what is behind, alpha 0 only adds light to it.
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const bind = ({ program, at }: Program, { seconds, driftSeconds, state, calmAreas }: Frame) => {
    gl.useProgram(program);
    // Programs that do not use one of these have no location for it, and WebGL skips the call.
    gl.uniform2f(at("uSize"), size.width, size.height);
    gl.uniform1f(at("uPixel"), 1 / size.pixelRatio);
    gl.uniform1f(at("uClock"), seconds);
    gl.uniform1f(at("uTime"), driftSeconds);
    gl.uniform4fv(at("uCells"), state);
    gl.uniform1i(at("uCalmCount"), calmAreas.length);
    if (calmAreas.length > 0) {
      gl.uniform4fv(at("uCalm"), calmAreas.flatMap(({ left, top, right, bottom }) => [left, top, right, bottom]));
    }
  };

  return {
    resize(width, height, pixelRatio) {
      size = { width, height, pixelRatio };
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },

    draw(frame) {
      gl.bindVertexArray(empty);
      bind(substrate, frame);
      gl.bindTexture(gl.TEXTURE_2D, noise);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      bind(halo, frame);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, frame.state.length / STATE_SIZE);

      bind(ember, frame);
      gl.drawArrays(gl.POINTS, 0, EMBER_COUNT);

      gl.bindVertexArray(mesh.vertexArray);
      bind(fibre, frame);
      for (const glow of [GLOW_REACH, 0]) {
        gl.uniform1f(fibre.at("uGlow"), glow);
        gl.drawElements(gl.TRIANGLES, mesh.indexCount, gl.UNSIGNED_INT, 0);
      }
    },

    dispose() {
      [substrate, halo, ember, fibre].forEach(({ program }) => gl.deleteProgram(program));
      gl.deleteTexture(noise);
      mesh.buffers.forEach(buffer => gl.deleteBuffer(buffer));
      [mesh.vertexArray, empty].forEach(vertexArray => gl.deleteVertexArray(vertexArray));
    },
  };
};

interface Program {
  program: WebGLProgram;
  at(uniform: string): WebGLUniformLocation | null;
}

const startProgram = (gl: WebGL2RenderingContext, vertex: string, fragment: string) => {
  const program = gl.createProgram();
  const shaders = ([[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const).map(([type, source]) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    return shader;
  });
  gl.linkProgram(program);
  return { program, shaders };
};

const finishProgram = (
  gl: WebGL2RenderingContext, { program, shaders }: ReturnType<typeof startProgram>
): Program => {
  if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
    const logs = [...shaders.map(shader => gl.getShaderInfoLog(shader)), gl.getProgramInfoLog(program)];
    throw new Error(`Neural shader: ${logs.filter(Boolean).join("\n")}`);
  }
  shaders.forEach(shader => gl.deleteShader(shader));
  const locations = new Map<string, WebGLUniformLocation | null>();
  const at = (uniform: string) => {
    if (!locations.has(uniform)) locations.set(uniform, gl.getUniformLocation(program, uniform));
    return locations.get(uniform) ?? null;
  };
  return { program, at };
};

/** Layered value noise that tiles, baked once so the substrate costs two texture reads per pixel. */
const createNoiseTexture = (gl: WebGL2RenderingContext) => {
  const sum = new Float32Array(NOISE_SIZE * NOISE_SIZE);
  let weight = 0.5;
  for (let cells = 4; cells <= 64; cells *= 2, weight /= 2) {
    const lattice = Float32Array.from({ length: cells * cells }, () => Math.random());
    // For each row, and equally each column: the lattice lines around it, and how far it is from one to the other.
    const lines = Array.from({ length: NOISE_SIZE }, (_, i) => {
      const position = (i / NOISE_SIZE) * cells;
      const before = Math.floor(position);
      const t = position - before;
      return { before, after: (before + 1) % cells, blend: t * t * t * (t * (t * 6 - 15) + 10) };
    });
    lines.forEach((row, y) => {
      const [above, below] = [row.before * cells, row.after * cells];
      lines.forEach(({ before, after, blend }, x) => {
        const top = lattice[above + before] * (1 - blend) + lattice[above + after] * blend;
        const bottom = lattice[below + before] * (1 - blend) + lattice[below + after] * blend;
        sum[y * NOISE_SIZE + x] += weight * (top * (1 - row.blend) + bottom * row.blend);
      });
    });
  }
  // Stretched to the full range, so every visit gets the same share of dark tissue and ember.
  const low = sum.reduce((min, value) => Math.min(min, value));
  const high = sum.reduce((max, value) => Math.max(max, value));
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(
    gl.TEXTURE_2D, 0, gl.R8, NOISE_SIZE, NOISE_SIZE, 0, gl.RED, gl.UNSIGNED_BYTE,
    Uint8Array.from(sum, value => ((value - low) / (high - low)) * 255)
  );
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  return texture;
};

// Floats per vertex for each attribute, in `location` order. They match the layout in FIBRE_VERTEX.
const ATTRIBUTE_SIZES = [2, 2, 2, 4, 1];
const FLOATS_PER_VERTEX = ATTRIBUTE_SIZES.reduce((sum, size) => sum + size, 0);

interface Mesh {
  vertices: number[];
  indices: number[];
}

/** Turns fibres into ribbons and somas into discs. Cells come deepest first, so nearer ones cover them. */
const buildMesh = ({ cells, neurites }: Connectome): Mesh => {
  const mesh: Mesh = { vertices: [], indices: [] };
  const structure = cells.map(() => [] as typeof neurites);
  const inputs: typeof neurites = [];
  for (const neurite of neurites) (neurite.kind === "input" ? inputs : structure[neurite.cell]).push(neurite);

  cells.forEach((cell, index) => {
    for (const { kind, points } of structure[index]) {
      // A firing cell also lights its own dendrites, but that fades with distance, as it does in real ones.
      const gain = kind === "axon" ? () => 1 : ({ distance }: NeuritePoint) => 0.95 * Math.exp(-distance / 75);
      addRibbon(mesh, points, index, cell.depth, gain, 1);
    }
    addSoma(mesh, cell, index);
  });
  for (const { cell, points } of inputs) {
    const start = points[0].distance;
    addRibbon(mesh, points, cell, cells[cell].depth, ({ distance }) => 0.35 + 0.6 * Math.exp(-(distance - start) / 90), 0);
  }
  return mesh;
};

const addRibbon = (
  { vertices, indices }: Mesh, points: NeuritePoint[], cell: number, depth: number,
  gain: (point: NeuritePoint) => number, atRest: 0 | 1
) => {
  const first = vertices.length / FLOATS_PER_VERTEX;
  points.forEach((point, i) => {
    const before = points[Math.max(0, i - 1)];
    const after = points[Math.min(points.length - 1, i + 1)];
    const length = Math.hypot(after.x - before.x, after.y - before.y) || 1;
    const [normalX, normalY] = [-(after.y - before.y) / length, (after.x - before.x) / length];
    const lit = gain(point);
    for (let side = -1; side <= 1; side += 2) {
      vertices.push(
        point.x, point.y, normalX, normalY, point.halfWidth, side, cell, point.distance, lit, atRest, depth
      );
    }
    if (i > 0) {
      const at = first + i * 2;
      indices.push(at - 2, at - 1, at, at, at - 1, at + 1);
    }
  });
};

const addSoma = ({ vertices, indices }: Mesh, cell: Connectome["cells"][number], index: number) => {
  const center = vertices.length / FLOATS_PER_VERTEX;
  // Signals start in the middle and reach the rim when they enter the neurites, so the light spreads out.
  const signalAt = (distance: number) => [index, distance, 1, 1, cell.depth];
  vertices.push(cell.x, cell.y, 0, 0, cell.radius, 0, ...signalAt(0));
  for (let i = 0; i <= SOMA_SIDES; i++) {
    const angle = (i / SOMA_SIDES) * Math.PI * 2;
    vertices.push(cell.x, cell.y, Math.cos(angle), Math.sin(angle), cell.radius, 1, ...signalAt(cell.radius));
    if (i > 0) indices.push(center, center + i, center + i + 1);
  }
};

const uploadMesh = (gl: WebGL2RenderingContext, { vertices, indices }: Mesh) => {
  const vertexArray = gl.createVertexArray();
  const buffers = [gl.createBuffer(), gl.createBuffer()];
  gl.bindVertexArray(vertexArray);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffers[0]);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers[1]);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(indices), gl.STATIC_DRAW);

  let offset = 0;
  ATTRIBUTE_SIZES.forEach((size, location) => {
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, FLOATS_PER_VERTEX * 4, offset * 4);
    offset += size;
  });
  gl.bindVertexArray(null);
  return { vertexArray, buffers, indexCount: indices.length };
};
