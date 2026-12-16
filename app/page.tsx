import Office from "@/components/Office";
import { buildOffice } from "@/data/office";
import { loadRows } from "@/lib/people";

export const revalidate = 60; // re-read the Google Sheet at most once a minute

export default async function Page() {
  const { rows } = await loadRows();
  const { people, bayTeams } = buildOffice(rows);
  return <Office people={people} bayTeams={bayTeams} />;
}
