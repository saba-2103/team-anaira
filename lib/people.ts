import { FALLBACK_ROWS, Row } from "@/data/office";
import { PEOPLE_SHEET_ID, PEOPLE_SHEET_TAB } from "@/data/source";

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

const KEYS: Record<string, keyof Row> = { name: "name", role: "role", city: "city", team: "team", "unofficial title": "title", title: "title", quip: "quip" };

export function rowsFromCsv(text: string): Row[] {
  const [head, ...body] = parseCsv(text);
  const cols = head.map((h) => KEYS[h.trim().toLowerCase()]);
  return body
    .map((r) => { const o: Partial<Row> = {}; cols.forEach((k, i) => { if (k) o[k] = r[i]?.trim(); }); return o as Row; })
    .filter((r) => r.name);
}

export async function loadRows(): Promise<{ rows: Row[]; live: boolean }> {
  if (!PEOPLE_SHEET_ID) return { rows: FALLBACK_ROWS, live: false };
  const url = `https://docs.google.com/spreadsheets/d/${PEOPLE_SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(PEOPLE_SHEET_TAB)}`;
  try {
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error(`sheet ${res.status}`);
    const rows = rowsFromCsv(await res.text());
    if (!rows.length) throw new Error("sheet empty");
    return { rows, live: true };
  } catch (e) {
    console.error("People sheet unavailable, using fallback:", e);
    return { rows: FALLBACK_ROWS, live: false };
  }
}
