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
  order: number; // row position in the sheet
  role?: string;
  team: string;
  bay: number;
  city: CityId;
  title?: string;
  quip?: string;
  look: string; // f_0..f_15 / b_0..b_11: walk<look> and lounge<look> sprites keep the same person when they get up
  sprite: string; // how they appear at home (desk, beanbag or on foot)
  portrait: string; // front-facing sprite for panels
  seat: Seat; // home spot; "walk" = no fixed spot, they roam
};

export const STAGE = { w: 1680, h: 1200 };

export const CITIES: Record<CityId, City> = {
  bengaluru: { id: "bengaluru", name: "Bengaluru", code: "BLR", left: "mumbai", right: "pune", dish: "Masala dosa", side: "+ filter coffee" },
  mumbai: { id: "mumbai", name: "Mumbai", code: "MUM", left: "pune", right: "bengaluru", dish: "Vada pav", side: "+ cutting chai" },
  pune: { id: "pune", name: "Pune", code: "PUN", left: "bengaluru", right: "mumbai", dish: "Misal pav", side: "+ masala chai" },
};
export const CITY_ORDER: CityId[] = ["bengaluru", "mumbai", "pune"];
// Slide direction for a city change: the left neighbour comes in from the left, anything else from the right.
export const dirTo = (from: CityId, to: CityId) => (CITIES[from].left === to ? -1 : 1);

export const TEAM_COLORS = ["#B9B2F4", "#9EDCC2", "#FFC39E", "#A9CBFF", "#FFE08A", "#F5B3C6"];
export const LOB_COLORS: Record<Lob, string> = { motor: "#1491FF", health: "#E5484D", life: "#12A37F", credit: "#E8722A" };

// Bay top-left corners in stage pixels (matches the room art).
export const BAYS = [[310, 330], [585, 330], [860, 330], [1135, 330], [310, 640], [1135, 640]];
export const HIRING = { bay: 5, seat: 3 }; // the open desk on every floor

// One row per person, as it comes from the Google Sheet.
export type Row = { name: string; role?: string; city?: string; team?: string; title?: string; quip?: string };

function seatsFor(bay: number): Seat[] {
  const [x, y] = BAYS[bay];
  const s1 = x + 79.55 - 36, s2 = x + 155.45 - 36;
  const all: Seat[] = [
    { x: s1, y: y + 26, w: 72, h: 64, kind: "front" },
    { x: s2, y: y + 26, w: 72, h: 64, kind: "front" },
    { x: s1, y: y + 86, w: 72, h: 74, kind: "back" },
    { x: s2, y: y + 86, w: 72, h: 74, kind: "back" },
  ];
  return all.filter((_, k) => !(bay === HIRING.bay && k === HIRING.seat));
}
export const LOUNGE: Seat[] = [[-150, -24], [150, -22], [-118, 40], [124, 42]].map(([dx, dy]) => ({ x: 860 + dx - 42, y: 731 + dy - 54, w: 84, h: 80, kind: "lounge" as const }));
// Floor cushions around the carrom board in the games corner.
export const CARROM: Seat[] = [[930, 1040], [1230, 1040]].map(([cx, cy]) => ({ x: cx - 42, y: cy - 54, w: 84, h: 80, kind: "lounge" as const }));
const BREAK = [...LOUNGE, ...CARROM];
export type PetRow = { name: string; type?: string; owner?: string; colour?: string; quip?: string };
export type Pet = { id: string; name: string; kind: "dog" | "cat"; sprite: string; ownerId?: string; ownerName?: string; city?: CityId; quip?: string };
const PET_COLOURS = ["brown", "black", "white", "golden", "grey", "orange"];

export type Office = { people: Person[]; bayTeams: Record<CityId, string[]>; pets: Pet[] };

// Pets follow their owner (matched by name from the sheet's Owner dropdown).
function buildPets(rows: PetRow[], people: Person[]): Pet[] {
  return rows.filter((r) => r.name?.trim()).map((r, i) => {
    const kind = r.type?.trim().toLowerCase() === "cat" ? "cat" : "dog";
    const colour = r.colour?.trim().toLowerCase() ?? "";
    const owner = people.find((p) => p.name.toLowerCase() === r.owner?.trim().toLowerCase());
    return { id: `pet-${i}`, name: r.name.trim(), kind, sprite: `${kind}_${PET_COLOURS.includes(colour) ? colour : PET_COLOURS[i % 6]}`,
      ownerId: owner?.id, ownerName: owner?.name ?? (r.owner?.trim() || undefined), city: owner?.city, quip: r.quip?.trim() || undefined };
  });
}

function cityOf(v: string | undefined): CityId {
  const t = (v ?? "").trim().toLowerCase();
  if (t.startsWith("mum") || t === "bombay") return "mumbai";
  if (t.startsWith("pun")) return "pune";
  return "bengaluru"; // blank or unknown cities go to Bengaluru
}

// Seat everyone: the first six teams in each city get the bays; anyone who doesn't fit
// makes a beanbag or carrom cushion home, and the rest roam the floor.
export function buildOffice(rows: Row[], petRows: PetRow[] = []): Office {
  const people: Person[] = [];
  const bayTeams = { bengaluru: [], mumbai: [], pune: [] } as Record<CityId, string[]>;
  let f = 0, b = 0;
  CITY_ORDER.forEach((city) => {
    const here = rows.filter((r) => r.name && cityOf(r.city) === city);
    const order = (r: Row) => rows.indexOf(r);
    const counts = new Map<string, number>();
    here.forEach((r) => { const t = r.team?.trim() || "Crew"; counts.set(t, (counts.get(t) ?? 0) + 1); });
    const teams = [...counts.keys()].slice(0, BAYS.length); // bays follow the sheet's row order
    bayTeams[city] = teams;
    const used = teams.map(() => 0);
    let brk = 0;
    here.forEach((r, i) => {
      const team = r.team?.trim() || "Crew";
      const bay = teams.indexOf(team);
      const base = { id: `${city}-${i}`, order: order(r), name: r.name.trim(), role: r.role?.trim() || undefined, team, bay: Math.max(bay, 0), city,
        title: r.title?.trim() || undefined, quip: r.quip?.trim() || undefined };
      const seats = bay >= 0 ? seatsFor(bay) : [];
      const seat = bay >= 0 && used[bay] < seats.length ? seats[used[bay]++] : undefined;
      if (seat?.kind === "back") { const k = b++ % 12; people.push({ ...base, look: `b_${k}`, sprite: `back_${k}`, portrait: `sitb_${k}`, seat }); return; }
      const k = f++ % 16, look = `f_${k}`, portrait = `front_${k}`;
      if (seat) people.push({ ...base, look, sprite: portrait, portrait, seat });
      else if (brk < BREAK.length) people.push({ ...base, look, sprite: `lounge${look}`, portrait, seat: BREAK[brk++] });
      else people.push({ ...base, look, sprite: `walk${look}`, portrait, seat: { x: 600 + (i * 97) % 700, y: 500, w: 60, h: 104, kind: "walk" } });
    });
  });
  people.sort((a, c) => a.order - c.order); // directory follows the sheet's row order
  return { people, bayTeams, pets: buildPets(petRows, people) };
}

// Used only if the Google Sheet can't be reached (same as the sheet's starting data).
export const FALLBACK_ROWS: Row[] = [
  { name: "Saba", role: "Lead – Design", city: "Bengaluru", team: "Design" },
  { name: "Sakshi", role: "Product Designer", city: "Mumbai", team: "Design" },
  { name: "Pranay", role: "Lead Engineer", city: "Pune", team: "Engineering" },
  { name: "Gourav", role: "SSE", city: "Bengaluru", team: "Engineering" },
  { name: "Sankalp Bhagwat", role: "Senior Backend Engineer", city: "Mumbai", team: "Engineering" },
  { name: "Pankaj Pandey", role: "Product", city: "Pune", team: "Product & QA" },
  { name: "Mihir", role: "QA", city: "Bengaluru", team: "Product & QA" },
  { name: "Saurabh Pardeshi", role: "Business Analyst L2", city: "Mumbai", team: "Business & Ops" },
  { name: "Sidharth", role: "Chief Of Staff", city: "Pune", team: "Business & Ops" },
  { name: "Mohan", city: "Bengaluru", team: "Crew" },
  { name: "Devang Mundhra", city: "Mumbai", team: "Crew" },
  { name: "Nikhil", city: "Pune", team: "Crew" },
  { name: "Kisalay", city: "Bengaluru", team: "Crew" },
  { name: "Vijay", city: "Mumbai", team: "Crew" },
  { name: "Soumyadip", city: "Pune", team: "Crew" },
  { name: "Guna", city: "Bengaluru", team: "Crew" },
  { name: "Rup Sahani", city: "Mumbai", team: "Crew" },
  { name: "Sakshi Tantak", city: "Pune", team: "Crew" },
  { name: "Divyansh Sharma", city: "Bengaluru", team: "Crew" },
  { name: "Vishnu Gupta", city: "Mumbai", team: "Crew" },
  { name: "Nishanth BS", city: "Pune", team: "Crew" },
  { name: "Vaibhav", city: "Bengaluru", team: "Crew" },
  { name: "Turab", city: "Mumbai", team: "Crew" },
  { name: "Sanjeev", city: "Pune", team: "Crew" },
  { name: "Mathew", city: "Bengaluru", team: "Crew" },
  { name: "Vaibhav Singh", city: "Mumbai", team: "Crew" },
  { name: "S. Mahesh", city: "Pune", team: "Crew" },
  { name: "Akash", city: "Bengaluru", team: "Crew" },
  { name: "Siddharth", city: "Mumbai", team: "Crew" },
  { name: "Ayan", city: "Pune", team: "Crew" },
  { name: "Ankit", city: "Bengaluru", team: "Crew" },
  { name: "Sayooj C", city: "Mumbai", team: "Crew" },
  { name: "Bala", city: "Pune", team: "Crew" },
  { name: "Narayan", city: "Bengaluru", team: "Crew" },
  { name: "Ayush Chouhan", city: "Mumbai", team: "Crew" },
  { name: "Shreedhar", city: "Pune", team: "Crew" },
  { name: "Jemin Jain", city: "Bengaluru", team: "Crew" },
];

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
