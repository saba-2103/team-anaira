import { FALLBACK_ROWS, PetRow, Row } from "@/data/office";
import { PEOPLE_SHEET_ID, PEOPLE_SHEET_TAB, PETS_SHEET_TAB } from "@/data/source";

// Minimal CSV parser (quoted fields, escaped quotes, newlines inside quotes).
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const KEYS: Record<string, string> = { name: "name", role: "role", city: "city", team: "team", "unofficial title": "title", title: "title", quip: "quip",
  type: "type", owner: "owner", colour: "colour", color: "colour",
  "skin tone": "skin", "hair style": "hair", "hair colour": "hc", "hair color": "hc", "facial hair": "beard", glasses: "glasses",
  headwear: "head", jewellery: "jewel", jewelry: "jewel", outfit: "outfit", "outfit colour": "shirt", "outfit color": "shirt" };

export function rowsFromCsv<T extends { name: string }>(text: string): T[] {
  const [head = [], ...body] = parseCsv(text);
  const cols = head.map((h) => KEYS[h.trim().toLowerCase()]);
  return body
    .map((r) => { const o: Record<string, string> = {}; cols.forEach((k, i) => { if (k) o[k] = r[i]?.trim(); }); return o as unknown as T; })
    .filter((r) => r.name);
}

const tabUrl = (tab: string) =>
  `https://docs.google.com/spreadsheets/d/${PEOPLE_SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tab)}`;

export async function loadPets(): Promise<PetRow[]> {
  if (!PEOPLE_SHEET_ID) return [];
  try {
    const res = await fetch(tabUrl(PETS_SHEET_TAB), { cache: "no-store" });
    if (!res.ok) throw new Error(`pets ${res.status}`);
    const text = await res.text();
    // gviz falls back to the first tab when a tab is missing; only trust it if it has an Owner column.
    return /owner/i.test(text.split("\n")[0]) ? rowsFromCsv<PetRow>(text) : [];
  } catch (e) {
    console.error("Pets tab unavailable:", e);
    return [];
  }
}

export async function loadRows(): Promise<{ rows: Row[]; live: boolean }> {
  if (!PEOPLE_SHEET_ID) return { rows: FALLBACK_ROWS, live: false };
  const url = tabUrl(PEOPLE_SHEET_TAB);
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`sheet ${res.status}`);
    const rows = rowsFromCsv<Row>(await res.text());
    if (!rows.length) throw new Error("sheet empty");
    return { rows, live: true };
  } catch (e) {
    console.error("People sheet unavailable, using fallback:", e);
    return { rows: FALLBACK_ROWS, live: false };
  }
}
