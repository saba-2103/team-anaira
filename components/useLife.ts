"use client";
import { useEffect, useState } from "react";
import { CARROM, LOUNGE, Person, Seat } from "@/data/office";

// Office life: everyone starts at home, then at random times strolls, roams, takes a beanbag,
// plays a game or hangs out in the kitchen, and comes back. People walk along three lanes
// (kitchen row, middle corridor, games row) joined by aisles, so they don't cut through desks.

export type Pose = "home" | "walk" | "stand" | "lounge";
export type Act = { pose: Pose; fx: number; fy: number; dur: number; dir: number };

type Lane = "K" | "C" | "G";
type Spot = { id: string; fx: number; fy: number; lane: Lane; pose: "stand" | "lounge" };

const LANE_Y: Record<Lane, number> = { K: 322, C: 600, G: 940 };
const LANE_X: Record<Lane, [number, number]> = { K: [340, 1380], C: [270, 1410], G: [300, 1400] };
const AISLES = { KC: [562, 836, 1111], CG: [580, 1112] };
const SPEED = 75; // stage px per second

const loungeFeet = (s: Seat) => ({ fx: s.x + 42, fy: s.y + 72 });
const BEANBAGS: Spot[] = LOUNGE.map((s, i) => ({ id: `bean${i}`, ...loungeFeet(s), lane: "C", pose: "lounge" }));
const GAMES: Spot[] = [
  { id: "pp0", fx: 420, fy: 1050, lane: "G", pose: "stand" },
  { id: "pp1", fx: 715, fy: 1050, lane: "G", pose: "stand" },
  ...CARROM.map((s, i): Spot => ({ id: `carrom${i}`, ...loungeFeet(s), lane: "G", pose: "lounge" })),
];
const KITCHEN: Spot[] = [1090, 1160, 1230, 1300].map((fx, i) => ({ id: `k${i}`, fx, fy: 326, lane: "K", pose: "stand" }));

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

function homeOf(p: Person): Spot {
  const s = p.seat;
  if (s.kind === "lounge") {
    const f = loungeFeet(s);
    return { id: `home-${p.id}`, ...f, lane: f.fy > 1000 ? "G" : "C", pose: "lounge" };
  }
  if (s.kind === "walk") return { id: `home-${p.id}`, fx: s.x + 30, fy: LANE_Y.C, lane: "C", pose: "stand" };
  return { id: `home-${p.id}`, fx: s.x + s.w / 2, fy: s.y + s.h - 4, lane: "C", pose: "stand" };
}

function lanePoint(): Spot {
  const lane = pick<Lane>(["K", "C", "C", "G"]);
  const [a, b] = LANE_X[lane];
  return { id: "free", fx: rand(a, b), fy: LANE_Y[lane] + rand(-14, 14), lane, pose: "stand" };
}

function route(from: { fx: number; fy: number; lane: Lane }, to: Spot): number[][] {
  const pts: number[][] = [[from.fx, LANE_Y[from.lane]]];
  let x = from.fx, lane = from.lane;
  while (lane !== to.lane) {
    const next: Lane = lane === "C" ? to.lane : "C";
    const aisles = lane === "G" || next === "G" ? AISLES.CG : AISLES.KC;
    const a = aisles.reduce((m, v) => (Math.abs(x - v) + Math.abs(v - to.fx) < Math.abs(x - m) + Math.abs(m - to.fx) ? v : m));
    pts.push([a, LANE_Y[lane]], [a, LANE_Y[next]]);
    x = a; lane = next;
  }
  pts.push([to.fx, LANE_Y[to.lane]], [to.fx, to.fy]);
  return pts.filter((p, i) => i === 0 || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 1);
}

export function useLife(people: Person[], enabled: boolean) {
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
    const free = (spots: Spot[]) => { const open = spots.filter((s) => !taken.has(s.id)); return open.length ? pick(open) : undefined; };
    people.forEach((p) => { if (p.seat.kind === "lounge") taken.add(`home-${p.id}`); });

    const live = async (p: Person) => {
      const home = homeOf(p);
      let here = { fx: home.fx, fy: home.fy, lane: home.lane }, dir = 1;
      const set = (a: Omit<Act, "dir">) => alive && setActs((m) => ({ ...m, [p.id]: { ...a, dir } }));
      const walkTo = async (to: Spot) => {
        set({ pose: "walk", fx: here.fx, fy: here.fy, dur: 0 });
        await sleep(0.05);
        for (const [x, y] of route(here, to).slice(1)) {
          const dur = Math.hypot(x - here.fx, y - here.fy) / SPEED;
          if (Math.abs(x - here.fx) > 1) dir = x > here.fx ? 1 : -1;
          set({ pose: "walk", fx: x, fy: y, dur });
          here = { fx: x, fy: y, lane: to.lane };
          await sleep(dur);
        }
        here = { fx: to.fx, fy: to.fy, lane: to.lane };
      };
      const stay = async (spot: Spot, s: number) => { set({ pose: spot.pose, fx: spot.fx, fy: spot.fy, dur: 0 }); await sleep(s); };
      const goHome = async () => {
        await walkTo(home);
        if (p.seat.kind === "walk") set({ pose: "stand", fx: home.fx, fy: home.fy, dur: 0 });
        else setActs((m) => { const n = { ...m }; delete n[p.id]; return n; }); // back to their seat sprite
      };
      const visit = async (spots: Spot[], min: number, max: number) => {
        const s = free(spots);
        if (!s) return false;
        taken.add(s.id);
        try { await walkTo(s); await stay(s, rand(min, max)); } finally { taken.delete(s.id); }
        return true;
      };

      await sleep(rand(3, 70)); // most people start at their desk
      for (;;) {
        if (p.seat.kind === "walk") { await walkTo(lanePoint()); await stay({ ...lanePoint(), fx: here.fx, fy: here.fy }, rand(1, 5)); continue; }
        const r = Math.random();
        let went = true;
        if (r < 0.2) { await walkTo(lanePoint()); await stay({ ...lanePoint(), fx: here.fx, fy: here.fy }, rand(2, 5)); }
        else if (r < 0.38) { for (let i = 0, n = Math.round(rand(3, 5)); i < n; i++) { await walkTo(lanePoint()); await sleep(rand(0.5, 2)); } }
        else if (r < 0.56) went = await visit(BEANBAGS, 20, 45);
        else if (r < 0.74) went = await visit(GAMES, 15, 35);
        else went = await visit(KITCHEN, 12, 30);
        if (went) await goHome();
        await sleep(rand(40, 140)); // then work a while before the next break
      }
    };
    people.forEach((p) => live(p).catch(() => {}));
    return () => { alive = false; timers.forEach(clearTimeout); setActs({}); };
  }, [people, enabled]);

  return acts;
}
