// Office content. People come from the team list; city and team for most people are
// provisional until confirmed (see `confirmed`). Swap for a CMS later.

export type CityId = "bengaluru" | "mumbai" | "pune";
export type Lob = "motor" | "health" | "life" | "credit";

export type City = {
  id: CityId;
  name: string;
  code: string;
  left: CityId;
  right: CityId;
  dish: string;
  side: string;
};

export type Seat = { x: number; y: number; w: number; h: number; kind: "front" | "back" | "lounge" | "walk" };

export type Person = {
  id: string;
  name: string;
  role?: string;
  team: string;
  bay: number;
  city: CityId;
  title?: string;
  quip?: string;
  sprite: string; // how they appear in the room
  portrait: string; // front-facing sprite for panels
  seat: Seat;
  path?: number[][]; // walkers: waypoints [x, y]
};

export const STAGE = { w: 1680, h: 1200 };

export const CITIES: Record<CityId, City> = {
  bengaluru: { id: "bengaluru", name: "Bengaluru", code: "BLR", left: "mumbai", right: "pune", dish: "Masala dosa", side: "+ filter coffee" },
  mumbai: { id: "mumbai", name: "Mumbai", code: "MUM", left: "pune", right: "bengaluru", dish: "Vada pav", side: "+ cutting chai" },
  pune: { id: "pune", name: "Pune", code: "PUN", left: "bengaluru", right: "mumbai", dish: "Misal pav", side: "+ masala chai" },
};
export const CITY_ORDER: CityId[] = ["bengaluru", "mumbai", "pune"];

// Bays are the same six teams on every floor.
export const TEAMS = ["Design", "Engineering", "Product & QA", "Business & Ops", "Crew", "Crew"];
export const TEAM_COLORS = ["#B9B2F4", "#9EDCC2", "#FFC39E", "#A9CBFF", "#FFE08A", "#F5B3C6"];
export const LOB_COLORS: Record<Lob, string> = { motor: "#1491FF", health: "#E5484D", life: "#12A37F", credit: "#E8722A" };

// Bay top-left corners in stage pixels (matches the room art).
export const BAYS = [[310, 330], [585, 330], [860, 330], [1135, 330], [310, 640], [1135, 640]];
export const HIRING = { bay: 5, seat: 3 }; // the open desk on every floor

// [name, role, team index]. Team index -1 = not known yet (sits with the Crew).
const TEAM_LIST: [string, string | undefined, number][] = [
  ["Saba", "Lead – Design", 0], ["Sakshi", "Product Designer", 0],
  ["Pranay", "Lead Engineer", 1], ["Gourav", "SSE", 1], ["Sankalp Bhagwat", "Senior Backend Engineer", 1],
  ["Pankaj Pandey", "Product", 2], ["Mihir", "QA", 2],
  ["Saurabh Pardeshi", "Business Analyst L2", 3], ["Sidharth", "Chief Of Staff", 3],
  ["Mohan", undefined, -1], ["Devang Mundhra", undefined, -1], ["Nikhil", undefined, -1], ["Kisalay", undefined, -1],
  ["Vijay", undefined, -1], ["Soumyadip", undefined, -1], ["Guna", undefined, -1], ["Rup Sahani", undefined, -1],
  ["Sakshi Tantak", undefined, -1], ["Divyansh Sharma", undefined, -1], ["Vishnu Gupta", undefined, -1],
  ["Nishanth BS", undefined, -1], ["Vaibhav", undefined, -1], ["Turab", undefined, -1], ["Sanjeev", undefined, -1],
  ["Mathew", undefined, -1], ["Vaibhav Singh", undefined, -1], ["S. Mahesh", undefined, -1], ["Akash", undefined, -1],
  ["Siddharth", undefined, -1], ["Ayan", undefined, -1], ["Ankit", undefined, -1], ["Sayooj C", undefined, -1],
  ["Bala", undefined, -1], ["Narayan", undefined, -1], ["Ayush Chouhan", undefined, -1], ["Shreedhar", undefined, -1],
  ["Jemin Jain", undefined, -1],
];

// Front-facing look that matches each back-view sprite, for panels.
const BACK_TO_FRONT = [0, 1, 2, 3, 4, 13, 11, 12, 6, 10, 9, 1];

function seatsFor(bay: number): Seat[] {
  const [x, y] = BAYS[bay];
  const s1 = x + 79.55 - 36, s2 = x + 155.45 - 36;
  return [
    { x: s1, y: y + 26, w: 72, h: 64, kind: "front" },
    { x: s2, y: y + 26, w: 72, h: 64, kind: "front" },
    { x: s1, y: y + 86, w: 72, h: 74, kind: "back" },
    { x: s2, y: y + 86, w: 72, h: 74, kind: "back" },
  ];
}
const LOUNGE: Seat[] = [[-150, -24], [150, -22], [-118, 40], [124, 42]].map(([dx, dy]) => ({ x: 860 + dx - 42, y: 731 + dy - 54, w: 84, h: 80, kind: "lounge" as const }));
// Floor cushions around the carrom board in the games corner.
const CARROM: Seat[] = [[930, 1040], [1230, 1040]].map(([cx, cy]) => ({ x: cx - 42, y: cy - 54, w: 84, h: 80, kind: "lounge" as const }));
const WALK: { seat: Seat; path: number[][] }[] = [
  { seat: { x: 720, y: 500, w: 60, h: 104, kind: "walk" }, path: [[720, 500], [1060, 500], [1060, 520], [720, 520]] },
  { seat: { x: 1060, y: 238, w: 60, h: 104, kind: "walk" }, path: [[1060, 238], [1340, 238]] },
];

function build(): Person[] {
  const out: Person[] = [];
  const used: Record<string, number> = {};
  const lounge: Record<string, number> = {}, walk: Record<string, number> = {};
  let crew = 0, f = 0, b = 0;
  TEAM_LIST.forEach(([name, role, team], i) => {
    // Provisional: spread people across the three cities.
    const city = CITY_ORDER[i % 3];
    const bay = team >= 0 ? team : 4 + (crew++ % 2);
    const key = `${city}-${bay}`;
    const n = used[key] ?? 0;
    const seats = seatsFor(bay).filter((_, k) => !(bay === HIRING.bay && k === HIRING.seat));
    const base = { id: `p${i}`, name, role, team: TEAMS[bay], bay, city };
    if (n < seats.length) {
      used[key] = n + 1;
      const seat = seats[n];
      if (seat.kind === "front") { const s = `front_${f++ % 16}`; out.push({ ...base, sprite: s, portrait: s, seat }); }
      else { const k = b++ % 12; out.push({ ...base, sprite: `back_${k}`, portrait: `front_${BACK_TO_FRONT[k]}`, seat }); }
    } else if ((lounge[city] ?? 0) < 4) {
      // Two on the lounge beanbags, then two at the carrom board.
      const k = (lounge[city] = (lounge[city] ?? 0) + 1) - 1;
      const v = (k + i) % 4;
      out.push({ ...base, sprite: `lounge_${v}`, portrait: `front_${[1, 4, 10, 12][v]}`, seat: k < 2 ? LOUNGE[k] : CARROM[k - 2] });
    } else {
      const k = (walk[city] = (walk[city] ?? 0) + 1) - 1;
      const v = (k * 2 + i) % 6;
      out.push({ ...base, sprite: `walk_${v}`, portrait: `front_${[0, 3, 6, 9, 11, 13][v]}`, ...WALK[k % 2] });
    }
  });
  return out;
}

export const PEOPLE: Person[] = build();

export const POLLY_INTRO = [
  { face: "happy", text: "Hi, I'm Polly! Welcome to the Anaira office." },
  { face: "wink", text: "Click anyone to say hello. Every bay is a team." },
  { face: "love", text: "Walk through the side doors to visit Mumbai, Pune and Bengaluru." },
];

export const POLLY_STORY = [
  { face: "happy", img: 1, text: "Anaira builds AI that makes insurance claims fast and fair." },
  { face: "neutral", img: 2, text: "We work across four lines of business: Motor, Health, Life and Credit. Spot their holograms in the corners." },
  { face: "wink", img: 3, text: "Motor is where we started: from a dented bumper to a settled claim, in minutes." },
  { face: "love", img: 4, text: "Three cities, one team. Every desk you see is a real person behind that speed." },
  { face: "alert", img: 5, text: "And the empty desk with the dashed tag? That one could be yours." },
];
