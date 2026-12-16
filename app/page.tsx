import Office from "@/components/Office";
import { buildOffice } from "@/data/office";
import { loadRows } from "@/lib/people";

export const dynamic = "force-dynamic"; // read the Google Sheet on every visit

export default async function Page() {
  const { rows } = await loadRows();
  const { people, bayTeams } = buildOffice(rows);
  return <Office people={people} bayTeams={bayTeams} />;
}
