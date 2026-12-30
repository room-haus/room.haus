import {Masonry, type Point} from './masonry';

// Signed normal of the exposed face. The same axis, response weight and
// centre go to every vertex so the shader moves whole stones as rigid units.
type Axis = -2 | -1 | 1 | 2 | 3;
function block(
  mesh: Masonry,
  axis: Axis,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  depth: number,
  shade: number,
  weight: number,
  mark = 0,
  bevel = 0.04,
  movement = Number(axis),
) {
  const point = (u: number, v: number, d: number): Point =>
    axis === 3
      ? [x + u, y - d, z + v]
      : Math.abs(axis) === 1
        ? [x + axis * d, y + v, z - axis * u]
        : [x + (axis * u) / 2, y + v, z + (axis * d) / 2];
  const ring = (d: number, inset = 0) => {
    const w = width / 2 - inset,
      h = height / 2 - inset;
    return [point(-w, -h, d), point(w, -h, d), point(w, h, d), point(-w, h, d)];
  };
  const base = ring(axis === 3 ? -0.89 : -0.34),
    shoulder = ring(depth - bevel),
    front = ring(depth, bevel);
  const face = (a: Point, b: Point, c: Point, d: Point, value: number, light = 0) =>
    mesh.face(a, b, c, d, value * shade, light, movement, weight, x, z);
  face(front[0], front[1], front[2], front[3], 1, mark);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(base[i], base[j], shoulder[j], shoulder[i], 0.54);
    if (bevel) face(shoulder[i], shoulder[j], front[j], front[i], [0.61, 1.08, 1.42, 0.91][i]);
  }
}

// Raised offerings, drawn in stone and gold on both sides of the nave.
const seals = [
  [
    '.....#.....',
    '..#..#..#..',
    '...#...#...',
    '....###....',
    '..##...##..',
    '.#..###..#.',
    '#...#.#...#',
    '.#..###..#.',
    '..##...##..',
    '....###....',
    '...#...#...',
    '..#..#..#..',
    '.....#.....',
  ],
  [
    '.....#.....',
    '....###....',
    '...#.#.#...',
    '..#..#..#..',
    '.#...#...#.',
    '.#..###..#.',
    '#####.#####',
    '.#..###..#.',
    '.#...#...#.',
    '..#..#..#..',
    '...#.#.#...',
    '....###....',
    '.....#.....',
  ],
  [
    '.....#.....',
    '.#########.',
    '..#.....#..',
    '..#..#..#..',
    '...#.#.#...',
    '....#.#....',
    '#....#....#',
    '....#.#....',
    '...#...#...',
    '..#..#..#..',
    '..#.###.#..',
    '.#########.',
    '.....#.....',
  ],
];

function tablet(mesh: Masonry, axis: Axis, x: number, z: number, pattern: string[]) {
  const tile = (u: number, y: number, w: number, h: number, depth: number, shade: number, light = 0) =>
    block(
      mesh,
      axis,
      x + (Math.abs(axis) === 2 ? (u * axis) / 2 : 0),
      y,
      z - (Math.abs(axis) === 1 ? u * axis : 0),
      w,
      h,
      depth,
      shade,
      0.4,
      light,
      light ? 0 : 0.032,
    );
  tile(0, 1.71, 1.26, 1.67, 0.43, 0.95);
  tile(0, 1.71, 1.09, 1.52, 0.475, 0.32);
  for (const side of [-1, 1]) {
    tile(0, 1.71 + side * 0.87, 0.91, 0.16, 0.46, 1.24);
    tile(0, 1.71 + side * 1.01, 0.51, 0.12, 0.405, 1);
    tile(0, 1.71 + side * 0.87, 0.34, 0.046, 0.47, 1, 6);
    for (const edge of [-1, 1]) tile(side * 0.59, 1.71 + edge * 0.69, 0.094, 0.094, 0.495, 1, 6);
  }
  pattern.forEach((line, row) => {
    for (const run of line.matchAll(/#+/g)) {
      const length = run[0].length;
      tile((run.index + (length - 11) / 2) * 0.078, 1.71 + (6 - row) * 0.078, length * 0.078, 0.078, 0.51, 1, 5);
    }
  });
}

export function wallBlocks(
  mesh: Masonry,
  x: number,
  z: number,
  dx: number,
  dz: number,
  low: number,
  high: number,
  size: number,
  variant: number,
  relief: boolean,
) {
  const axis = (-dx - 2 * dz) as Axis;
  const rows = Math.round((high - low) / 0.5),
    height = (high - low) / rows;
  const unit = size / 8;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < 8;) {
      const index = (row * 7 + col * 3 + variant * 5) % 13;
      const span = Math.min(8 - col, (row % 2 && !col) || index < 4 ? 1 : 2);
      const offset = (col + span / 2 - 4) * unit;
      const base = !row && !low;
      block(
        mesh,
        axis,
        x + dz * offset,
        low + (row + 0.5) * height,
        z - dx * offset,
        span * unit - 0.015,
        height - 0.016,
        base ? 0.34 : 0.14 + (index % 5) * 0.029,
        0.8 + index * 0.028,
        base ? 0.14 : 0.14 + (index % 4) * 0.28,
      );
      col += span;
    }
  }
  if (relief) tablet(mesh, axis, x, z + size / 2, seals[Math.abs(Math.round(z / size)) % seals.length]);
}

export function vault(mesh: Masonry, x: number, y: number, z: number, size: number) {
  const unit = size / 5;
  for (let i = -2; i <= 2; i++) {
    for (let j = -2; j <= 2; j++) {
      const band = Math.max(Math.abs(i), Math.abs(j));
      block(
        mesh,
        3,
        x + i * unit,
        y,
        z + j * unit,
        unit - 0.025,
        unit - 0.025,
        0.12 + band * 0.11,
        0.81 + band * 0.09,
        1 - band * 0.32,
        0,
        0.062,
      );
    }
  }
}

// Graduated pipes slide through a fixed socket. Group the longer outer
// pipes on the low end and let the upper register lift the shorter ones.
export function organ(mesh: Masonry, axis: -1 | -2, x: number, z: number, scale: number) {
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const offset = side * (1.04 + 0.16 * i) * scale;
      const px = x + (axis === -2 ? offset : 0),
        pz = z + (axis === -1 ? offset : 0);
      const top = (2.58 - i * 0.22) * scale,
        width = 0.133 * scale;
      const band = 5 + Math.floor(i / 2);
      const weight = (0.8 + i * 0.08) * scale;
      const pipe = (y: number, h: number, d: number, shade: number, mark = 0) =>
        block(mesh, axis, px, y, pz, width, h, d * scale, shade, weight, mark, 0.018 * scale, band);
      pipe(top / 2 - scale, top + 2 * scale, 0.205, 1.28);
      pipe(top, 0.11 * scale, 0.222, 1.2, 8);
      pipe(top - 0.21 * scale, 0.19 * scale, 0.218, 0.38);
      block(mesh, axis, px, 0.33 * scale, pz, width + 0.017 * scale, 0.66 * scale, 0.27 * scale, 0.8, 0);
    }
  }
}
