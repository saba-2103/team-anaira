// Office content. Placeholder people for now: swap this file for real data (or a CMS) later.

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
  teams: string[]; // one per bay, in bay order
};

export type Seat = { x: number; y: number; w: number; h: number; kind: "front" | "back" | "lounge" | "walk" };

export type Person = {
  id: string;
  name: string;
  role: string;
  team: string;
  bay: number;
  city: CityId;
  title: string;
  quip: string;
  joined: string;
  askMe: string;
  lob: Lob;
  isNew?: boolean;
  sprite: string;
  seat: Seat;
  path?: number[][]; // walkers: waypoints [x, y]
};

export const STAGE = { w: 1440, h: 900 };

export const CITIES: Record<CityId, City> = {
  bengaluru: {
    id: "bengaluru", name: "Bengaluru", code: "BLR", left: "mumbai", right: "pune",
    dish: "Masala dosa", side: "+ filter coffee",
    teams: ["Design", "Engineering", "Data & AI", "Product", "Claims Ops", "People"],
  },
  mumbai: {
    id: "mumbai", name: "Mumbai", code: "MUM", left: "pune", right: "bengaluru",
    dish: "Vada pav", side: "+ cutting chai",
    teams: ["Sales", "Partnerships", "Claims Ops", "Finance", "Underwriting", "Marketing"],
  },
  pune: {
    id: "pune", name: "Pune", code: "PUN", left: "bengaluru", right: "mumbai",
    dish: "Misal pav", side: "+ masala chai",
    teams: ["Engineering", "QA", "Platform", "Support", "Data & AI", "Design"],
  },
};
export const CITY_ORDER: CityId[] = ["bengaluru", "mumbai", "pune"];

export const TEAM_COLORS = ["#B9B2F4", "#9EDCC2", "#FFC39E", "#A9CBFF", "#FFE08A", "#F5B3C6"];
export const LOB_COLORS: Record<Lob, string> = { motor: "#1491FF", health: "#E5484D", life: "#12A37F", credit: "#E8722A" };

// Bay top-left corners in stage pixels (matches the room art).
export const BAYS = [[190, 330], [465, 330], [740, 330], [1015, 330], [190, 640], [1015, 640]];
// The open desk shown as "Your desk here" (bay index, per city).
export const HIRING_BAY: Record<CityId, number> = { bengaluru: 5, mumbai: 2, pune: 5 };

const FIRST = ["Ananya", "Rohan", "Meera", "Kabir", "Isha", "Arjun", "Zoya", "Dev", "Tara", "Neel", "Sana", "Vikram",
  "Aisha", "Kunal", "Priya", "Farhan", "Riya", "Siddharth", "Nisha", "Aditya", "Mira", "Yash", "Leela", "Omar",
  "Pooja", "Harsh", "Diya", "Karan", "Simran", "Varun", "Naina", "Rahul", "Tanvi", "Aman", "Ira", "Jay"];
const LAST = ["Mehta", "Iyer", "Shah", "Rao", "Kapoor", "Nair", "Khan", "Joshi", "Menon", "Pillai", "Desai", "Bose"];
const TITLES = ["Chief Bug Whisperer", "Keeper of the Figma Layers", "Spreadsheet Sorcerer", "Claims Speedrunner",
  "Head of Snack Strategy", "Professional Rubber Duck", "Pixel Diplomat", "Minister of Dark Mode",
  "Grand Master of Standups", "Polly's Best Friend", "Retry-Logic Philosopher", "Lord of the Dropdowns"];
const QUIPS = ["If the claim settles in 4 minutes, I want it in 3.", "I name my variables after snacks.",
  "Ship it, then make it pretty. Or the other way round.", "There's always room for one more dashboard.",
  "My desk plant has better uptime than prod.", "Ask me about my favourite keyboard shortcut.",
  "Coffee first, edge cases second.", "I read the docs. All of them. Twice."];
const ASK = ["Claims rules engine", "Design systems", "Fraud signals", "Underwriting models", "Hiring", "Good chai spots"];
const LOBS: Lob[] = ["motor", "health", "life", "credit"];

let n = 0;
const pick = <T,>(arr: T[], i: number) => arr[i % arr.length];

function makePerson(city: City, bay: number, sprite: string, seat: Seat, extra: Partial<Person> = {}): Person {
  const i = n++;
  const first = pick(FIRST, i);
  return {
    id: `${city.code.toLowerCase()}-${i}`,
    name: `${first} ${pick(LAST, i * 7 + 3)}`,
    role: `${city.teams[bay]} · ${i % 3 === 0 ? "Lead" : i % 3 === 1 ? "Senior" : "Associate"}`,
    team: city.teams[bay],
    bay,
    city: city.id,
    title: pick(TITLES, i * 5 + 1),
    quip: pick(QUIPS, i * 3 + 2),
    joined: `${pick(["Jan", "Mar", "Jun", "Aug", "Oct"], i)} 202${3 + (i % 4)}`,
    askMe: pick(ASK, i),
    lob: pick(LOBS, i),
    sprite,
    seat,
    ...extra,
  };
}

function buildCity(id: CityId, ci: number): Person[] {
  const city = CITIES[id];
  const out: Person[] = [];
  let f = ci * 4, b = ci * 3;
  BAYS.forEach(([x, y], bay) => {
    const s1 = x + 79.55 - 36, s2 = x + 155.45 - 36;
    out.push(makePerson(city, bay, `front_${f++ % 16}`, { x: s1, y: y + 26, w: 72, h: 64, kind: "front" }, { isNew: bay === 3 && ci === 0 }));
    out.push(makePerson(city, bay, `front_${f++ % 16}`, { x: s2, y: y + 26, w: 72, h: 64, kind: "front" }));
    out.push(makePerson(city, bay, `back_${b++ % 12}`, { x: s1, y: y + 86, w: 72, h: 74, kind: "back" }));
    if (bay !== HIRING_BAY[id]) out.push(makePerson(city, bay, `back_${b++ % 12}`, { x: s2, y: y + 86, w: 72, h: 74, kind: "back" }));
  });
  // On a break: beanbags around the rug (centre 740, 731).
  [[-150, -24], [150, -22], [-118, 40]].forEach(([dx, dy], k) =>
    out.push(makePerson(city, (k + ci) % 6, `lounge_${(k + ci) % 4}`, { x: 740 + dx - 42, y: 731 + dy - 54, w: 84, h: 80, kind: "lounge" })));
  // Walking around.
  out.push(makePerson(city, 1, `walk_${(ci * 2) % 6}`, { x: 600, y: 500, w: 60, h: 104, kind: "walk" }, { path: [[600, 500], [940, 500], [940, 520], [600, 520]] }));
  out.push(makePerson(city, 2, `walk_${(ci * 2 + 1) % 6}`, { x: 900, y: 238, w: 60, h: 104, kind: "walk" }, { path: [[900, 238], [1180, 238]] }));
  return out;
}

export const PEOPLE: Person[] = CITY_ORDER.flatMap(buildCity);

export const POLLY_INTRO = [
  { face: "happy", text: "Hi, I'm Polly! Welcome to the Anaira office." },
  { face: "wink", text: "Click anyone to say hello. Every bay is a team." },
  { face: "love", text: "Walk through the side doors to visit Mumbai, Pune and Bengaluru." },
];

export const POLLY_STORY = [
  { face: "happy", text: "Anaira builds AI that makes insurance claims fast and fair." },
  { face: "neutral", text: "We work across four lines of business: Motor, Health, Life and Credit. Spot their holograms in the corners." },
  { face: "wink", text: "Motor is where we started: a dented bumper to a settled claim, in minutes." },
  { face: "love", text: "Three cities, one team. Every desk you see is a real person behind that speed." },
  { face: "alert", text: "And the empty desk with the dashed tag? That one could be yours." },
];
