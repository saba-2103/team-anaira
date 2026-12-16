"use client";
import { useEffect, useState } from "react";
import { CARROM, LOUNGE, Person, Seat } from "@/data/office";
import { seatGroup, type Layout } from "@/data/layout";
import { buildFloor, cellOf, findPath, G } from "@/data/floor";

// Office life: everyone starts at home, then at random times strolls, roams, takes a beanbag,
// plays a game or hangs out in the kitchen, and comes back. Routes come from a floor map, so
// people walk around desks, plants and furniture, and they step around (or wait for) each other.

export type Pose = "home" | "walk" | "stand" | "lounge";
export type Face = "down" | "up" | "side";
export type Act = { pose: Pose; fx: number; fy: number; dur: number; dir: number; face: Face };

type Spot = { id: string; fx: number; fy: number; pose: "stand" | "lounge" };

const SPEED = 75; // stage px per second
const MAX_WALKING = 3; // only a few people up and about at once, so the room stays calm

const loungeFeet = (s: Seat) => ({ fx: s.x + 42, fy: s.y + 72 });

function spots(L: Layout) {
  const at = (sp: Spot, gx: number): Spot => ({ ...sp, fx: sp.fx + L.dx(gx) });
  return {
    beanbags: LOUNGE.map((s, i) => at({ id: `bean${i}`, ...loungeFeet(s), pose: "lounge" }, 860)),
    games: [
      at({ id: "pp0", fx: 410, fy: 1040, pose: "stand" }, 565),
      at({ id: "pp1", fx: 722, fy: 1040, pose: "stand" }, 565),
      ...CARROM.map((s, i) => at({ id: `carrom${i}`, ...loungeFeet(s), pose: "lounge" }, 1080)),
    ],
    kitchen: [1150, 1220, 1290].map((fx, i) => at({ id: `k${i}`, fx, fy: 336, pose: "stand" }, 1160)),
  };
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

function homeOf(p: Person, L: Layout): Spot {
  const s = { ...p.seat, x: p.seat.x + L.dx(seatGroup(p.seat, p.bay)) };
  if (s.kind === "lounge") return { id: `home-${p.id}`, ...loungeFeet(s), pose: "lounge" };
  if (s.kind === "walk") return { id: `home-${p.id}`, fx: s.x + 30, fy: s.y + s.h, pose: "stand" };
  return { id: `home-${p.id}`, fx: s.x + s.w / 2, fy: s.y + s.h - 4, pose: "stand" };
}

export function useLife(people: Person[], enabled: boolean, L: Layout) {
  const [acts, setActs] = useState<Record<string, Act>>({});

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    const taken = new Set<string>();
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const sleep = (s: number) => new Promise<void>((res, rej) => {
      const t = setTimeout(() => { timers.delete(t); if (alive) res(); else rej(new Error("stop")); }, s * 1000);
      timers.add(t);
    });
    const S = spots(L);
    const floor = buildFloor(L);
    let walking = 0;
    const free = (xs: Spot[]) => { const open = xs.filter((s) => !taken.has(s.id)); return open.length ? pick(open) : undefined; };

    // Where everyone's feet are, and the leg they're walking right now (if any).
    const where = new Map<string, { x: number; y: number; to?: [number, number] }>();
    const homes = new Map(people.map((p) => [p.id, homeOf(p, L)]));
    homes.forEach((h, id) => where.set(id, { x: h.fx, y: h.fy }));

    const around = (set: Set<number>, x: number, y: number) => {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) set.add(cellOf(floor, x + dx * G, y + dy * G));
    };
    // Cells other people stand on or are about to walk through.
    const busyFor = (id: string) => {
      const busy = new Set<number>();
      where.forEach((w, other) => {
        if (other === id) return;
        around(busy, w.x, w.y);
        if (w.to) {
          const [tx, ty] = w.to, n = Math.ceil(Math.hypot(tx - w.x, ty - w.y) / G);
          for (let k = 1; k <= n; k++) around(busy, w.x + ((tx - w.x) * k) / n, w.y + ((ty - w.y) * k) / n);
        }
      });
      return busy;
    };
    const legClear = (busy: Set<number>, x0: number, y0: number, x1: number, y1: number) => {
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (G / 2)));
      const s = cellOf(floor, x0, y0);
      for (let k = 1; k <= n; k++) {
        const c = cellOf(floor, x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n);
        if (c !== s && busy.has(c)) return false;
      }
      return true;
    };
    // A random open floor cell outside the team bays.
    const randomSpot = (): Spot => {
      for (;;) {
        const i = Math.floor(Math.random() * floor.cols * floor.rows);
        if (floor.blocked[i] || floor.bay[i]) continue;
        return { id: "free", fx: (i % floor.cols) * G + G / 2, fy: Math.floor(i / floor.cols) * G + G / 2, pose: "stand" };
      }
    };

    const live = async (p: Person) => {
      const home = homes.get(p.id)!;
      let dir = 1, face: Face = "down";
      const me = where.get(p.id)!;
      const set = (a: Omit<Act, "dir" | "face">) => alive && setActs((m) => ({ ...m, [p.id]: { ...a, dir, face } }));

      // Walk to a spot. Re-plans around people who get in the way; gives up after a few tries.
      const walkTo = async (to: Spot) => {
        while (walking >= MAX_WALKING) await sleep(rand(1, 3)); // wait for a free "walking" slot
        walking++;
        try {
          set({ pose: "walk", fx: me.x, fy: me.y, dur: 0 });
          await sleep(0.05);
          for (let tries = 0; tries < 6; tries++) {
            const path = findPath(floor, [me.x, me.y], [to.fx, to.fy], busyFor(p.id));
            if (path) {
              // Only straight moves: split any diagonal leg into horizontal then vertical.
              const legs: number[][] = [];
              let px = me.x, py = me.y;
              for (const [x, y] of path.slice(1)) {
                if (Math.abs(x - px) > 1 && Math.abs(y - py) > 1) legs.push([x, py]);
                legs.push([x, y]); px = x; py = y;
              }
              let blocked = false;
              for (const [x, y] of legs) {
                if (!legClear(busyFor(p.id), me.x, me.y, x, y)) { blocked = true; break; }
                const dur = Math.hypot(x - me.x, y - me.y) / SPEED;
                if (Math.abs(x - me.x) > 1) { dir = x > me.x ? 1 : -1; face = "side"; }
                else face = y > me.y ? "down" : "up";
                me.to = [x, y];
                set({ pose: "walk", fx: x, fy: y, dur });
                await sleep(dur);
                me.x = x; me.y = y; me.to = undefined;
              }
              if (!blocked) return true;
            }
            // Someone's in the way: stand still a moment, then try again.
            set({ pose: "stand", fx: me.x, fy: me.y, dur: 0 });
            await sleep(rand(1, 2.5));
          }
          return false;
        } finally { walking--; me.to = undefined; }
      };
      const stay = async (spot: Spot, s: number) => { face = "down"; set({ pose: spot.pose, fx: spot.fx, fy: spot.fy, dur: 0 }); await sleep(s); };
      const goHome = async () => {
        while (!(await walkTo(home))) await sleep(rand(1, 3));
        if (p.seat.kind === "walk") set({ pose: "stand", fx: home.fx, fy: home.fy, dur: 0 });
        else setActs((m) => { const n = { ...m }; delete n[p.id]; return n; }); // back to their seat sprite
      };
      const visit = async (xs: Spot[], min: number, max: number) => {
        const s = free(xs);
        if (!s) return false;
        taken.add(s.id);
        try { if (await walkTo(s)) await stay(s, rand(min, max)); } finally { taken.delete(s.id); }
        return true;
      };
      const stroll = async (n: number, min: number, max: number) => {
        for (let i = 0; i < n; i++) if (await walkTo(randomSpot())) await stay({ id: "here", fx: me.x, fy: me.y, pose: "stand" }, rand(min, max));
      };

      await sleep(rand(3, 70)); // most people start at their desk
      for (;;) {
        if (p.seat.kind === "walk") { await stroll(1, 8, 30); continue; }
        const r = Math.random();
        let went = true;
        if (r < 0.2) await stroll(1, 3, 8);
        else if (r < 0.38) await stroll(Math.round(rand(2, 4)), 0.5, 2);
        else if (r < 0.56) went = await visit(S.beanbags, 20, 45);
        else if (r < 0.74) went = await visit(S.games, 15, 35);
        else went = await visit(S.kitchen, 12, 30);
        if (went) await goHome();
        await sleep(rand(40, 140)); // then work a while before the next break
      }
    };
    people.forEach((p) => live(p).catch(() => {}));
    return () => { alive = false; timers.forEach(clearTimeout); setActs({}); };
  }, [people, enabled, L]);

  return acts;
}
