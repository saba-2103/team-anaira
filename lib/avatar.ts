// People sprites, drawn in the browser from each person's look (sheet columns G–O), then turned
// into the same dot-matrix style as the room. Port of tools/art sprites.py + walkcycle.py.

export type Look = {
  skin: string; hc: string; hair: string; shirt: string; outfit: string;
  beard?: string; glasses?: string; head?: string; jewel?: string;
};

const SKIN = ["#F1C9A5", "#E0AE86", "#C68E64", "#9A6544", "#EBBB97", "#7A4E34"];
const HAIRC = ["#1A1622", "#2A1F1A", "#4A3020", "#14121C", "#8C929E", "#3B2A20"];
const SHIRT = ["#5B63D6", "#1491FF", "#12A37F", "#E8722A", "#E5484D", "#F2B544", "#2B3566", "#9AD07A", "#F5B3C6", "#46C6F0", "#FFFFFF", "#8C8CF2"];
const INK = "#1A1426", PANTS = "#2B3566", SHOE = "#FFFFFF";
export const BAGS = ["#F2B544", "#E5484D", "#2E9B9F", "#5B63D6"];

// Auto looks for people whose avatar cells are blank (same as the earlier fixed sprites).
const L = (skin: number, hc: number, hair: string, shirt: string, outfit: string, x: Partial<Look> = {}): Look =>
  ({ skin: SKIN[skin], hc: HAIRC[hc], hair, shirt, outfit, ...x });
export const AUTO_FRONT: Look[] = [
  L(1, 0, "short", "#1491FF", "shirt", { beard: "short", glasses: "rect" }),
  L(0, 1, "long", "#E8722A", "kurta", { jewel: "bindi" }),
  L(2, 3, "curly", "#12A37F", "hoodie", { glasses: "round" }),
  L(4, 2, "bun", "#F5B3C6", "tee", { jewel: "studs" }),
  L(3, 3, "buzz", "#FFFFFF", "tee", { beard: "full", glasses: "sun" }),
  L(1, 0, "sidepart", "#2B3566", "blazer", { beard: "moustache" }),
  L(0, 0, "wavy", "#5B63D6", "tee", { glasses: "rect", jewel: "hoops" }),
  L(2, 0, "short", "#46C6F0", "shirt", { head: "turban", beard: "full" }),
  L(4, 1, "long", "#9AD07A", "tee", { head: "hijab" }),
  L(5, 0, "quiff", "#F2B544", "hoodie", { beard: "stubble", head: "headphones" }),
  L(1, 4, "bald", "#8C8CF2", "sweater", { glasses: "round", beard: "short" }),
  L(3, 1, "braid", "#E5484D", "saree", { jewel: "bindi" }),
  L(0, 2, "short", "#12A37F", "tee", { head: "cap" }),
  L(2, 0, "ponytail", "#1491FF", "shirt", { glasses: "round" }),
  L(4, 3, "curly", "#2B3566", "hoodie", { beard: "short", head: "beanie" }),
  L(1, 1, "bun", "#FFFFFF", "blazer", { jewel: "nosepin", glasses: "rect" }),
];
export const AUTO_BACK: Look[] = ([["short"], ["long"], ["curly"], ["bun"], ["buzz"], ["ponytail"], ["braid"], ["short", "cap"], ["wavy"], ["bald"], ["short", "headphones"], ["long"]] as [string, string?][])
  .map(([hair, head], k) => ({ skin: SKIN[k % 6], hc: HAIRC[k % 4], hair, head, shirt: SHIRT[k], outfit: "tee" }));

// Sheet dropdown values -> look fields. "None" clears a feature; a blank cell keeps the auto look.
const PICK: Record<string, Record<string, string>> = {
  skin: { light: "#F1C9A5", fair: "#EBBB97", wheatish: "#E0AE86", tan: "#C68E64", brown: "#9A6544", deep: "#7A4E34" },
  hc: { black: "#1A1622", "dark brown": "#2A1F1A", brown: "#4A3020", grey: "#8C929E", gray: "#8C929E" },
  hair: { short: "short", "side part": "sidepart", quiff: "quiff", "buzz cut": "buzz", buzz: "buzz", curly: "curly", wavy: "wavy", long: "long", bun: "bun", ponytail: "ponytail", braid: "braid", bald: "bald" },
  beard: { none: "", stubble: "stubble", moustache: "moustache", "short beard": "short", "full beard": "full" },
  glasses: { none: "", round: "round", rectangle: "rect", sunglasses: "sun" },
  head: { none: "", turban: "turban", hijab: "hijab", cap: "cap", beanie: "beanie", headphones: "headphones" },
  jewel: { none: "", bindi: "bindi", studs: "studs", hoops: "hoops", "nose pin": "nosepin" },
  outfit: { "t-shirt": "tee", tshirt: "tee", shirt: "shirt", hoodie: "hoodie", sweater: "sweater", kurta: "kurta", blazer: "blazer", saree: "saree" },
  shirt: { blue: "#1491FF", sky: "#46C6F0", indigo: "#5B63D6", lavender: "#8C8CF2", navy: "#2B3566", green: "#12A37F", lime: "#9AD07A",
    yellow: "#F2B544", orange: "#E8722A", red: "#E5484D", pink: "#F5B3C6", white: "#FFFFFF" },
};
export type LookCells = Partial<Record<keyof typeof PICK, string>>;
export function applyCells(base: Look, cells: LookCells): Look {
  const o: Look = { ...base };
  // Once someone's avatar is filled in at all, blank extras mean "none" rather than the auto look's.
  if ((Object.keys(PICK) as (keyof LookCells)[]).some((k) => cells[k]?.trim())) { delete o.beard; delete o.glasses; delete o.head; delete o.jewel; }
  for (const k of Object.keys(PICK) as (keyof Look)[]) {
    const v = cells[k as keyof LookCells]?.trim().toLowerCase();
    if (!v || !(v in PICK[k])) continue;
    const val = PICK[k][v];
    if (val) o[k] = val; else delete o[k];
  }
  return o;
}

// ---- drawing (stage units, drawn at 2x like the original) ----
const S = 2;
type Col = string | [number, number, number, number];
const hx = (h: string, a = 255): Col => { const n = h.replace("#", ""); return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16), a]; };
const css = (c: Col) => (typeof c === "string" ? c : `rgba(${c[0]},${c[1]},${c[2]},${c[3] / 255})`);
const dark = (h: string, f = 0.72) => { const [r, g, b] = hx(h) as number[]; return `rgb(${Math.floor(r * f)},${Math.floor(g * f)},${Math.floor(b * f)})`; };
type P = [number, number];
const bez = (p0: P, p1: P, p2: P, n = 16): P[] => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n; return [(1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]];
});

class C {
  cv: HTMLCanvasElement; x: CanvasRenderingContext2D;
  constructor(public w: number, public h: number) {
    this.cv = document.createElement("canvas"); this.cv.width = w * S; this.cv.height = h * S;
    this.x = this.cv.getContext("2d", { willReadFrequently: true })!; this.x.scale(S, S); this.x.lineJoin = "round";
  }
  private rr(x: number, y: number, w: number, h: number, rad: number) {
    const r = Math.max(0, Math.min(rad, w / 2, h / 2)); const c = this.x;
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  r(x: number, y: number, w: number, h: number, f: Col | null, rad = 0, o?: Col, ow = 0) {
    if (f) { this.rr(x, y, w, h, rad); this.x.fillStyle = css(f); this.x.fill(); }
    if (o) { this.rr(x + ow / 2, y + ow / 2, w - ow, h - ow, rad); this.x.strokeStyle = css(o); this.x.lineWidth = ow; this.x.stroke(); }
  }
  e(cx: number, cy: number, rx: number, ry: number, f: Col | null, o?: Col, ow = 0) {
    const c = this.x;
    if (f) { c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = css(f); c.fill(); }
    if (o) { c.beginPath(); c.ellipse(cx, cy, Math.max(0.1, rx - ow / 2), Math.max(0.1, ry - ow / 2), 0, 0, Math.PI * 2); c.strokeStyle = css(o); c.lineWidth = ow; c.stroke(); }
  }
  p(pts: P[], f: Col) { const c = this.x; c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); c.fillStyle = css(f); c.fill(); }
  l(pts: P[], col: Col, w = 1) { const c = this.x; c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.strokeStyle = css(col); c.lineWidth = Math.max(0.5, w); c.lineCap = "butt"; c.stroke(); }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, col: Col, w = 1) {
    const c = this.x; c.beginPath(); c.ellipse(cx, cy, Math.max(0.1, rx - w / 2), Math.max(0.1, ry - w / 2), 0, (a0 * Math.PI) / 180, (a1 * Math.PI) / 180);
    c.strokeStyle = css(col); c.lineWidth = w; c.lineCap = "butt"; c.stroke();
  }
}

const LONG = ["long", "wavy", "braid", "ponytail"];
function head(c: C, x: number, y: number, o: Look, back = false) {
  const { skin: sk, hc, hair: st } = o;
  if (LONG.includes(st) && !back) c.r(x - 18, y - 12, 36, st !== "wavy" ? 36 : 26, hc, 14);
  if (o.head === "hijab") { c.e(x, y + 2, 21, 23, "#3E7C8C"); c.r(x - 20, y + 6, 40, 22, "#3E7C8C", 10); }
  c.e(x, y, 17, 17, !back ? sk : st !== "bald" && st !== "buzz" ? hc : sk);
  if (back) {
    if (st === "bald") c.e(x - 5, y - 7, 5, 3, [255, 255, 255, 90]);
    else if (st === "buzz") c.e(x, y, 17, 17, hx(hc, 140));
    if (LONG.includes(st)) c.r(x - 17, y, 34, 24, hc, 12);
    if (st === "bun") c.e(x, y - 17, 8, 8, hc);
    if (st === "ponytail") c.r(x - 4, y + 8, 8, 22, hc, 4);
    if (st === "braid") for (let k = 0; k < 4; k++) c.e(x, y + 14 + k * 7, 5, 4, hc);
    if (o.head === "cap") c.e(x, y - 4, 18, 14, "#1491FF");
    if (o.head === "headphones") c.arc(x, y, 19, 19, 180, 360, INK, 3);
    if (o.head === "turban") c.p([...bez([x - 19, y - 1], [x - 22, y - 30], [x, y - 30]), ...bez([x, y - 30], [x + 22, y - 30], [x + 19, y - 1]), ...bez([x + 19, y - 1], [x, y + 6], [x - 19, y - 1])], "#E0A030");
    if (o.head === "beanie") { c.p([...bez([x - 18, y - 3], [x - 18, y - 28], [x, y - 28]), ...bez([x, y - 28], [x + 18, y - 28], [x + 18, y - 3])], "#E8722A"); c.r(x - 19, y - 9, 38, 8, "#C95A18", 3); }
    if (o.head === "hijab") c.e(x, y, 19, 20, "#3E7C8C");
    return;
  }
  c.e(x - 6, y + 2, 2.4, 3, INK); c.e(x + 6, y + 2, 2.4, 3, INK);
  c.arc(x, y + 6, 5, 4, 20, 160, "#7A3E2E", 1.6);
  c.e(x - 10, y + 8, 3.2, 2, hx("#FF7AA8", 110)); c.e(x + 10, y + 8, 3.2, 2, hx("#FF7AA8", 110));
  if (o.head !== "hijab") {
    if (st === "short" || LONG.includes(st)) c.p([...bez([x - 17, y + 1], [x - 18, y - 21], [x, y - 20]), ...bez([x, y - 20], [x + 18, y - 21], [x + 17, y + 1]), ...bez([x + 17, y + 1], [x + 11, y - 11], [x, y - 11]), ...bez([x, y - 11], [x - 11, y - 11], [x - 17, y + 1])], hc);
    else if (st === "sidepart") c.p([...bez([x - 17, y + 2], [x - 20, y - 22], [x + 2, y - 21]), ...bez([x + 2, y - 21], [x + 20, y - 20], [x + 17, y + 2]), ...bez([x + 17, y + 2], [x + 13, y - 14], [x - 3, y - 13]), [x - 8, y - 8]], hc);
    else if (st === "curly") ([[-13, -6], [-10, -15], [0, -19], [10, -15], [13, -6], [-4, -14], [6, -13]] as P[]).forEach(([dx, dy]) => c.e(x + dx, y + dy, 7, 7, hc));
    else if (st === "bun") { c.e(x, y - 21, 8, 8, hc); c.p([...bez([x - 17, y + 1], [x - 18, y - 21], [x, y - 20]), ...bez([x, y - 20], [x + 18, y - 21], [x + 17, y + 1]), ...bez([x + 17, y + 1], [x + 10, y - 12], [x, y - 12]), ...bez([x, y - 12], [x - 10, y - 12], [x - 17, y + 1])], hc); }
    else if (st === "buzz") c.p([...bez([x - 17, y - 2], [x - 17, y - 20], [x, y - 20]), ...bez([x, y - 20], [x + 17, y - 20], [x + 17, y - 2]), ...bez([x + 17, y - 2], [x + 9, y - 11], [x, y - 11]), ...bez([x, y - 11], [x - 9, y - 11], [x - 17, y - 2])], hx(hc, 150));
    else if (st === "bald") c.e(x - 6, y - 9, 5, 3, [255, 255, 255, 110]);
    else if (st === "quiff") c.p([...bez([x - 17, y], [x - 18, y - 20], [x - 4, y - 21]), ...bez([x - 4, y - 21], [x + 8, y - 33], [x + 19, y - 21]), [x + 17, y], ...bez([x + 17, y], [x + 10, y - 12], [x, y - 12]), ...bez([x, y - 12], [x - 10, y - 12], [x - 17, y])], hc);
  }
  const b = o.beard;
  const chin = (deep: number, col: Col) => c.p([...bez([x - 15, y + 3], [x - 14, y + deep], [x, y + deep + 1]), ...bez([x, y + deep + 1], [x + 14, y + deep], [x + 15, y + 3]), ...bez([x + 15, y + 3], [x + 9, y + 12], [x, y + 12]), ...bez([x, y + 12], [x - 9, y + 12], [x - 15, y + 3])], col);
  if (b === "full") { c.p([...bez([x - 17, y - 1], [x - 18, y + 25], [x, y + 26]), ...bez([x, y + 26], [x + 18, y + 25], [x + 17, y - 1]), ...bez([x + 17, y - 1], [x + 10, y + 11], [x, y + 11]), ...bez([x, y + 11], [x - 10, y + 11], [x - 17, y - 1])], hc); c.arc(x, y + 9, 5, 3, 20, 160, "#E9B9A0", 1.6); }
  else if (b === "short") chin(19, hc);
  else if (b === "moustache") c.p([[x - 7, y + 7], [x, y + 4.5], [x + 7, y + 7], [x, y + 8.5]], hc);
  else if (b === "stubble") chin(19, hx(hc, 80));
  const g = o.glasses;
  if (g === "round") { c.e(x - 6, y + 2, 5, 5, null, INK, 1.6); c.e(x + 6, y + 2, 5, 5, null, INK, 1.6); }
  else if (g === "rect") { c.r(x - 12, y - 1, 10, 7, null, 0, INK, 1.6); c.r(x + 2, y - 1, 10, 7, null, 0, INK, 1.6); }
  else if (g === "sun") { c.r(x - 13, y - 1, 11, 8, INK, 3); c.r(x + 2, y - 1, 11, 8, INK, 3); c.l([[x - 2, y + 1], [x + 2, y + 1]], INK, 1.5); }
  const h = o.head;
  if (h === "cap") { c.p([...bez([x - 18, y - 3], [x - 18, y - 24], [x, y - 24]), ...bez([x, y - 24], [x + 18, y - 24], [x + 18, y - 3])], "#1491FF"); c.p([[x - 4, y - 6], [x + 26, y - 5], [x + 24, y - 1], [x - 4, y - 2]], "#0E6FCC"); }
  else if (h === "beanie") { c.p([...bez([x - 18, y - 3], [x - 18, y - 28], [x, y - 28]), ...bez([x, y - 28], [x + 18, y - 28], [x + 18, y - 3])], "#E8722A"); c.r(x - 19, y - 9, 38, 8, "#C95A18", 3); c.e(x, y - 29, 4, 4, "#FFFFFF"); }
  else if (h === "turban") { c.p([...bez([x - 19, y - 1], [x - 22, y - 30], [x, y - 30]), ...bez([x, y - 30], [x + 22, y - 30], [x + 19, y - 1]), ...bez([x + 19, y - 1], [x + 10, y - 10], [x, y - 10]), ...bez([x, y - 10], [x - 10, y - 10], [x - 19, y - 1])], "#E0A030"); c.l(bez([x - 17, y - 9], [x, y - 28], [x + 17, y - 13]), "#C98A1E", 3); }
  else if (h === "hijab") c.p([...bez([x - 18, y + 4], [x - 20, y - 22], [x, y - 22]), ...bez([x, y - 22], [x + 20, y - 22], [x + 18, y + 4]), ...bez([x + 18, y + 4], [x + 15, y - 13], [x, y - 14]), ...bez([x, y - 14], [x - 15, y - 13], [x - 18, y + 4])], "#3E7C8C");
  else if (h === "headphones") { c.arc(x, y, 20, 21, 180, 360, INK, 3); c.r(x - 24, y - 4, 9, 15, "#46C6F0", 4); c.r(x + 15, y - 4, 9, 15, "#46C6F0", 4); }
  const j = o.jewel;
  if (j === "bindi") c.e(x, y - 7, 1.8, 1.8, "#D02A2A");
  else if (j === "studs") { c.e(x - 17, y + 4, 2, 2, "#E8B84B"); c.e(x + 17, y + 4, 2, 2, "#E8B84B"); }
  else if (j === "hoops") { c.e(x - 17, y + 8, 3.5, 3.5, null, "#E8B84B", 1.5); c.e(x + 17, y + 8, 3.5, 3.5, null, "#E8B84B", 1.5); }
  else if (j === "nosepin") c.e(x + 3, y + 4.5, 1.4, 1.4, "#E8B84B");
}

function torso(c: C, x: number, y: number, o: Look, back = false) {
  const col = o.shirt;
  const body = [...bez([x - 20, y + 30], [x - 21, y + 2], [x, y]), ...bez([x, y], [x + 21, y + 2], [x + 20, y + 30])];
  c.p(body, col);
  if (col === "#FFFFFF") c.l(body, "#AEB8CC", 1.2);
  if (back) return;
  const out = o.outfit;
  if (out === "shirt") { c.p([[x - 8, y + 1], [x, y + 9], [x - 3, y + 1]], "#FFFFFF"); c.p([[x + 8, y + 1], [x, y + 9], [x + 3, y + 1]], "#FFFFFF"); }
  else if (out === "hoodie") { c.l([[x - 3, y + 6], [x - 3, y + 16]], "#FFFFFF", 1.4); c.l([[x + 3, y + 6], [x + 3, y + 16]], "#FFFFFF", 1.4); }
  else if (out === "kurta") c.l([[x, y + 3], [x, y + 18]], "#E8B84B", 1.6);
  else if (out === "blazer") { c.p([[x - 6, y], [x, y + 14], [x + 6, y]], "#FFFFFF"); c.p([[x - 20, y + 30], [x - 20, y + 4], [x - 6, y], [x, y + 16], [x - 2, y + 30]], "#2B3566"); c.p([[x + 20, y + 30], [x + 20, y + 4], [x + 6, y], [x, y + 16], [x + 2, y + 30]], "#2B3566"); }
  else if (out === "saree") { c.p([[x + 18, y + 6], [x + 6, y], [x - 6, y + 1], [x - 18, y + 28], [x - 10, y + 30], [x + 4, y + 8]], "#E5484D"); c.l([[x - 10, y + 30], [x + 4, y + 8]], "#E8B84B", 1.4); }
  else if (out === "sweater") { c.arc(x, y + 1, 7, 5, 20, 160, dark(col, 0.8), 2.2); c.l([[x - 19, y + 27], [x + 19, y + 27]], dark(col, 0.8), 2.2); }
  else c.arc(x, y + 1, 7, 5, 20, 160, hx("#000000", 60), 1.5);
}

// Seated at a desk, facing the room (also the profile portrait).
function sitFront(o: Look) { const c = new C(72, 64), x = 36, y = 30; c.r(10, 14, 52, 50, "#3C4A85", 14); torso(c, x, y + 16, o); head(c, x, y, o); return c; }
// Seated with their back to the room.
function sitBack(o: Look) {
  const c = new C(72, 74), x = 36, y = 24;
  torso(c, x, y + 16, o, true); head(c, x, y, o, true);
  c.r(12, 46, 48, 28, "#3C4A85", 10); c.r(12, 46, 48, 6, "#4E5DA0", 3); return c;
}
function lounger(o: Look, bag: string) {
  const c = new C(84, 80), x = 42, y = 26;
  c.e(x, 58, 34, 20, bag); c.e(x - 8, 50, 18, 10, [255, 255, 255, 60]);
  torso(c, x, y + 16, o); c.r(x - 24, y + 36, 48, 12, PANTS, 6); head(c, x, y, o);
  c.r(x + 8, y + 26, 18, 12, "#AAB4C8", 2); return c;
}

// ---- walk cycle: rows down / up / side, 4 frames ----
const PW = 60, PH = 112, SW = [1, 0, -1, 0];
function personFront(o: Look, s: number, back = false) {
  const c = new C(PW, PH), x = 30, y = 20, bob = s === 0 ? -1.5 : 0, yy = y + bob;
  for (const [side, sg] of [[-1, 1], [1, -1]]) { const ext = 3 * s * sg, lx = x + side * 7 - 5; c.r(lx, yy + 40, 10, 40 + ext, PANTS, 5); c.r(lx - 1, yy + 77 + ext, 12, 7, SHOE, 3, "#AEB8CC", 1); }
  const arms = () => { for (const [side, sg] of [[-1, -1], [1, 1]]) { const ext = 3 * s * sg, ax = x + side * 20 - 4; c.r(ax, yy + 20, 9, 26 + ext, o.shirt, 4); c.e(ax + 4.5, yy + 48 + ext, 5, 5, o.skin); } };
  if (back) { arms(); torso(c, x, yy + 16, o, true); head(c, x, yy, o, true); }
  else { torso(c, x, yy + 16, o); arms(); head(c, x, yy, o); }
  return c;
}
function limb(c: C, x0: number, y0: number, ang: number, len: number, w: number, col: Col, end?: "shoe" | "hand", endr = 0, endcol: Col = SHOE) {
  const a = (ang * Math.PI) / 180, x1 = x0 + Math.sin(a) * len, y1 = y0 + Math.cos(a) * len;
  c.l([[x0, y0], [x1, y1]], col, w); c.e(x0, y0, w / 2, w / 2, col); c.e(x1, y1, w / 2, w / 2, col);
  if (end === "shoe") c.r(x1 - 4, y1 - 2, 13, 6, endcol, 3, "#AEB8CC", 1);
  else if (end === "hand") c.e(x1, y1, endr, endr, endcol);
}
function headSide(c: C, x: number, y: number, o: Look) {
  const { skin: sk, hc, hair: st, head: hd } = o;
  if (hd === "hijab") { c.e(x - 1, y + 2, 19, 21, "#3E7C8C"); c.r(x - 16, y + 8, 22, 22, "#3E7C8C", 8); c.e(x + 5, y + 3, 11, 13, sk); }
  else {
    if (st === "long" || st === "wavy" || st === "braid") c.r(x - 17, y - 6, 16, st !== "wavy" ? 36 : 28, hc, 8);
    if (st === "ponytail") c.r(x - 22, y - 2, 8, 22, hc, 4);
    c.e(x, y, 17, 17, sk); c.p([[x + 15, y + 2], [x + 20, y + 5], [x + 15, y + 8]], sk);
    if (st !== "bald" && hd !== "turban") {
      c.p([...bez([x + 14, y - 6], [x + 6, y - 22], [x - 8, y - 18]), ...bez([x - 8, y - 18], [x - 20, y - 10], [x - 14, y + 10]), [x - 6, y + 6], [x - 4, y - 6], [x + 6, y - 8]], st === "buzz" ? hx(hc, 150) : hc);
      if (st === "curly") ([[-12, -10], [-4, -17], [6, -16], [-15, 0]] as P[]).forEach(([dx, dy]) => c.e(x + dx, y + dy, 7, 7, hc));
      if (st === "quiff") c.p([[x - 2, y - 16], [x + 10, y - 26], [x + 16, y - 12]], hc);
      if (st === "bun") c.e(x - 12, y - 14, 8, 8, hc);
      if (st === "braid") for (let k = 0; k < 3; k++) c.e(x - 10, y + 22 + k * 7, 5, 4, hc);
    } else if (st === "bald") c.e(x - 3, y - 9, 5, 3, [255, 255, 255, 110]);
    c.e(x - 4, y + 4, 4, 5, sk); c.e(x - 4, y + 4, 2, 3, hx("#000000", 40));
    if (o.jewel === "studs" || o.jewel === "hoops") c.e(x - 4, y + 10, 2, 2, "#E8B84B");
  }
  c.e(x + 9, y + 1, 2.2, 3, INK); c.e(x + 8, y + 8, 3, 2, hx("#FF7AA8", 110)); c.l([[x + 11, y + 10], [x + 15, y + 10]], "#7A3E2E", 1.5);
  if (o.jewel === "nosepin") c.e(x + 17, y + 6, 1.4, 1.4, "#E8B84B");
  if (o.jewel === "bindi") c.e(x + 13, y - 6, 1.6, 1.6, "#D02A2A");
  const b = o.beard;
  if (b === "full" || b === "short" || b === "stubble") c.p([...bez([x - 2, y + 8], [x + 2, b === "full" ? y + 22 : y + 18], [x + 16, y + 12]), [x + 17, y + 8], [x + 6, y + 12]], b !== "stubble" ? hc : hx(hc, 80));
  else if (b === "moustache") c.p([[x + 9, y + 8], [x + 17, y + 7], [x + 15, y + 10]], hc);
  if (o.glasses) { c.r(x + 5, y - 2, 9, 7, o.glasses === "sun" ? INK : null, 2, INK, 1.6); c.l([[x + 5, y + 1], [x - 3, y]], INK, 1.4); }
  if (hd === "cap") { c.p([...bez([x - 17, y - 2], [x - 14, y - 24], [x + 4, y - 22]), ...bez([x + 4, y - 22], [x + 16, y - 18], [x + 16, y - 4])], "#1491FF"); c.p([[x + 10, y - 6], [x + 28, y - 4], [x + 26, y], [x + 10, y - 2]], "#0E6FCC"); }
  else if (hd === "beanie") { c.p([...bez([x - 18, y - 2], [x - 16, y - 28], [x, y - 28]), ...bez([x, y - 28], [x + 16, y - 26], [x + 17, y - 3])], "#E8722A"); c.r(x - 18, y - 9, 36, 8, "#C95A18", 3); }
  else if (hd === "turban") c.p([...bez([x - 19, y], [x - 22, y - 30], [x, y - 30]), ...bez([x, y - 30], [x + 20, y - 28], [x + 17, y - 2]), ...bez([x + 17, y - 2], [x + 6, y - 10], [x - 19, y])], "#E0A030");
  else if (hd === "headphones") { c.arc(x - 2, y, 18, 20, 200, 340, INK, 3); c.r(x - 10, y - 4, 12, 15, "#46C6F0", 4); }
}
function personSide(o: Look, s: number) {
  const c = new C(PW, PH), x = 30, y = 20, bob = s === 0 ? -1.5 : 0, hy = y + 46 + bob, sa = 26 * s;
  const far: Col = [70, 82, 140, 255];
  limb(c, x, y + 22 + bob, -sa, 24, 8, o.shirt, "hand", 4.5, o.skin);
  if (s === 0) { limb(c, x, hy, -14, 36, 10, far, "shoe"); limb(c, x, hy, 10, 38, 10, PANTS, "shoe"); }
  else { limb(c, x, hy, -sa, 38, 10, far, "shoe"); limb(c, x, hy, sa, 38, 10, PANTS, "shoe"); }
  c.r(x - 11, y + 16 + bob, 22, 34, o.shirt, 8);
  if (o.shirt === "#FFFFFF") c.r(x - 11, y + 16 + bob, 22, 34, null, 8, "#AEB8CC", 1.2);
  limb(c, x + 1, y + 22 + bob, sa, 24, 8, o.shirt !== "#FFFFFF" ? dark(o.shirt, 0.86) : "#E6EAF2", "hand", 4.5, o.skin);
  headSide(c, x, y + bob, o);
  return c;
}

// ---- dot-matrix: same 5x5 round dots on a 4px grid as tools/art/dot.py ----
const STAMP: P[] = []; for (let dy = 0; dy < 5; dy++) for (let dx = 0; dx < 5; dx++) if (!((dx === 0 || dx === 4) && (dy === 0 || dy === 4))) STAMP.push([dx, dy]);
function dotmatrix(src: HTMLCanvasElement, into: ImageData, ox: number, oy: number, cell = 4) {
  const W = src.width, H = src.height, a = src.getContext("2d")!.getImageData(0, 0, W, H).data, out = into.data, OW = into.width, OH = into.height;
  for (let y = 0; y < H; y += cell) for (let x = 0; x < W; x += cell) {
    let al = 0, r = 0, g = 0, b = 0, n = 0;
    for (let yy = y; yy < Math.min(H, y + cell); yy++) for (let xx = x; xx < Math.min(W, x + cell); xx++) {
      const i = (yy * W + xx) * 4, w = a[i + 3] / 255 + 1e-6; al += a[i + 3]; n++; r += a[i] * w; g += a[i + 1] * w; b += a[i + 2] * w;
    }
    if (al / n / 255 < 0.35) continue;
    let ws = 0; for (let yy = y; yy < Math.min(H, y + cell); yy++) for (let xx = x; xx < Math.min(W, x + cell); xx++) ws += a[(yy * W + xx) * 4 + 3] / 255 + 1e-6;
    const cr = r / ws, cg = g / ws, cb = b / ws;
    for (const [dx, dy] of STAMP) {
      const px = x + dx, py = y + dy; if (px >= W || py >= H) continue;
      const X = ox + px, Y = oy + py; if (X >= OW || Y >= OH) continue;
      const j = (Y * OW + X) * 4; out[j] = cr; out[j + 1] = cg; out[j + 2] = cb; out[j + 3] = 255;
    }
  }
}
function toUrl(frames: C[][], w: number, h: number) {
  const cv = document.createElement("canvas"); cv.width = frames[0].length * w * S; cv.height = frames.length * h * S;
  const ctx = cv.getContext("2d")!, img = ctx.createImageData(cv.width, cv.height);
  frames.forEach((row, r) => row.forEach((c, f) => dotmatrix(c.cv, img, f * w * S, r * h * S)));
  ctx.putImageData(img, 0, 0); return cv.toDataURL("image/png");
}

export type Sprites = { walk: string; front: string; back: string; lounge: string };
const cache = new Map<string, Sprites>();
export function spritesFor(o: Look, bag: string): Sprites {
  const key = JSON.stringify([o, bag]);
  let s = cache.get(key);
  if (!s) {
    s = {
      walk: toUrl([SW.map((k) => personFront(o, k)), SW.map((k) => personFront(o, k, true)), SW.map((k) => personSide(o, k))], PW, PH),
      front: toUrl([[sitFront(o)]], 72, 64),
      back: toUrl([[sitBack(o)]], 72, 74),
      lounge: toUrl([[lounger(o, bag)]], 84, 80),
    };
    cache.set(key, s);
  }
  return s;
}
