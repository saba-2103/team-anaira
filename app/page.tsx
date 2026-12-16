import Office from "@/components/Office";
import { buildOffice } from "@/data/office";
import { loadPets, loadRows } from "@/lib/people";

export const dynamic = "force-dynamic"; // read the Google Sheet on every visit

export default async function Page() {
  const [{ rows }, petRows] = await Promise.all([loadRows(), loadPets()]);
  const { people, bayTeams, pets } = buildOffice(rows, petRows);
  return <Office people={people} bayTeams={bayTeams} pets={pets} />;
}
