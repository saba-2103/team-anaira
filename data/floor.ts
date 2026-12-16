import { BAYS, LOUNGE, CARROM } from "./office";
import type { Layout } from "./layout";

// Walkable floor map. Furniture footprints (in base coordinates, with the group they move with)
// are blocked on a grid; people route around them with A* using only straight moves.

export const G = 16; // grid cell, stage px
const TOP = 236, BOTTOM = 1184;
type Box = [x: number, y: number, w: number, h: number, gx: number];

const PLANTS: [number, number, number][] = [[342, 232, 1.2], [176, 250, 1], [1504, 250, 1], [176, 880, 1.1], [1504, 880, 1.1], [80, 300, 1], [1600, 300, 1],
  [300, 1150, 1.2], [800, 1170, 1], [1330, 1160, 1.2], [760, 960, 0.9], [80, 1180, 1], [1600, 1180, 1]];

function furniture(): Box[] {
  const b: Box[] = [];
  BAYS.forEach(([x, y]) => {
    const gx = x + 117.5;
    b.push([x + 35, y + 92, 165, 40, gx]); // desk (front-row feet sit just above it, back-row just below)
    b.push([x + 202, y + 10, 30, 36, gx]); // bay plant
  });
  [[224, 350], [1456, 350], [224, 810], [1456, 810]].forEach(([cx, cy]) => b.push([cx - 60, cy - 34, 120, 58, cx])); // holograms
  [200, 1480].forEach((cx) => b.push([cx - 24, 596, 48, 28, cx])); // signpost bases
  [92, 1588].forEach((x) => b.push([x - 20, 664, 40, 84, x])); // water coolers
  PLANTS.forEach(([px, py, s]) => b.push([px - 17 * s, py - 6, 34 * s, 34 * s, px]));
  b.push([1026, 226, 388, 94, 1160]); // kitchen island + stools
  b.push([812, 712, 96, 44, 860], [832, 648, 56, 44, 860], [1102, 628, 36, 30, 860], [586, 612, 40, 40, 860], [1072, 822, 40, 40, 860]); // lounge table, beanbag, lamp, plants
  b.push([786, 538, 116, 44, 860]); // Polly's pad
  b.push([432, 952, 266, 160, 565]); // ping-pong table
  b.push([1012, 972, 136, 136, 1080]); // carrom board
  b.push([86, 1066, 158, 60, 165], [1436, 1066, 158, 60, 1515]); // book shelves
  return b;
}
// Cushions people sit on: blocked for walking unless they're your destination.
export function cushions(L: Layout) {
  return [...LOUNGE.map((s) => [s.x + 42, s.y + 72, 860]), ...CARROM.map((s) => [s.x + 42, s.y + 72, 1080])]
    .map(([fx, fy, gx]) => ({ fx: fx + L.dx(gx), fy }));
}

export type Floor = { cols: number; rows: number; blocked: Uint8Array; bay: Uint8Array };

export function buildFloor(L: Layout): Floor {
  const cols = Math.ceil(L.W / G), rows = Math.ceil(1200 / G);
  const blocked = new Uint8Array(cols * rows), bay = new Uint8Array(cols * rows);
  const mark = (arr: Uint8Array, x: number, y: number, w: number, h: number) => {
    for (let r = Math.max(0, Math.floor(y / G)); r <= Math.min(rows - 1, Math.floor((y + h) / G)); r++)
      for (let c = Math.max(0, Math.floor(x / G)); c <= Math.min(cols - 1, Math.floor((x + w) / G)); c++) arr[r * cols + c] = 1;
  };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = c * G + G / 2, y = r * G + G / 2;
    if (y < TOP || y > BOTTOM || x < 44 || x > L.W - 44) blocked[r * cols + c] = 1;
  }
  // Feet need room for the body: pad sideways by half a person, a little up/down.
  furniture().forEach(([x, y, w, h, gx]) => mark(blocked, x + L.dx(gx) - 14, y - 4, w + 28, h + 8));
  cushions(L).forEach(({ fx, fy }) => mark(blocked, fx - 28, fy - 26, 56, 32));
  BAYS.forEach(([x, y]) => mark(bay, x + L.dx(x + 117.5), y, 235, 180));
  return { cols, rows, blocked, bay };
}

export const cellOf = (f: Floor, x: number, y: number) =>
  Math.min(f.rows - 1, Math.max(0, Math.floor(y / G))) * f.cols + Math.min(f.cols - 1, Math.max(0, Math.floor(x / G)));

// A* over 4-neighbour cells. Turns and walking through other teams' bays cost extra, so routes
// are calm and straight. `busy` holds cells taken by other people right now.
export function findPath(f: Floor, from: [number, number], to: [number, number], busy: Set<number>): number[][] | null {
  const s = cellOf(f, ...from), t = cellOf(f, ...to);
  const free = (i: number) => i === s || i === t || (!f.blocked[i] && !busy.has(i));
  const N = f.cols * f.rows, gs = new Float32Array(N * 4).fill(Infinity), prev = new Int32Array(N * 4).fill(-1);
  const tc = t % f.cols, tr = Math.floor(t / f.cols);
  const h = (i: number) => Math.abs((i % f.cols) - tc) + Math.abs(Math.floor(i / f.cols) - tr);
  const open: [number, number][] = []; // [f, state]
  const push = (st: number, g: number) => { open.push([g + h(st >> 2), st]); };
  for (let d = 0; d < 4; d++) { gs[s * 4 + d] = 0; push(s * 4 + d, 0); }
  const DX = [1, -1, 0, 0], DY = [0, 0, 1, -1];
  let end = -1, iter = 0;
  while (open.length && iter++ < 40000) {
    let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i;
    const [, st] = open[bi]; open[bi] = open[open.length - 1]; open.pop();
    const i = st >> 2, d0 = st & 3, g0 = gs[st];
    if (i === t) { end = st; break; }
    const c = i % f.cols, r = Math.floor(i / f.cols);
    for (let d = 0; d < 4; d++) {
      const nc = c + DX[d], nr = r + DY[d];
      if (nc < 0 || nr < 0 || nc >= f.cols || nr >= f.rows) continue;
      const ni = nr * f.cols + nc;
      if (!free(ni)) continue;
      const g = g0 + 1 + (d !== d0 && i !== s ? 3 : 0) + (f.bay[ni] && ni !== t ? 2 : 0);
      const ns = ni * 4 + d;
      if (g < gs[ns]) { gs[ns] = g; prev[ns] = st; push(ns, g); }
    }
  }
  if (end < 0) return null;
  const cells: number[] = [];
  for (let st = end; st >= 0; st = prev[st]) cells.push(st >> 2);
  cells.reverse();
  // Corner points only: start, every turn, goal. Cells become cell centres.
  const pt = (i: number) => [(i % f.cols) * G + G / 2, Math.floor(i / f.cols) * G + G / 2];
  const pts: number[][] = [from];
  for (let k = 1; k < cells.length - 1; k++) {
    const [ax, ay] = pt(cells[k - 1]), [bx, by] = pt(cells[k]), [cx, cy] = pt(cells[k + 1]);
    if ((ax === bx) !== (bx === cx) || (ay === by) !== (by === cy)) pts.push([bx, by]);
  }
  pts.push(to);
  return pts;
}
