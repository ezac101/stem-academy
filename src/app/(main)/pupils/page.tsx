import { listClasses, listPupils } from "@/lib/queries";
import PupilsTable from "./PupilsTable";

export default async function PupilsPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string; classId?: string }>;
}) {
  const params = await searchParams;
  const [pupils, classes] = await Promise.all([
    listPupils(params.q, params.classId),
    listClasses()
  ]);
  return <PupilsTable pupils={pupils} classes={classes} q={params.q ?? ""} classId={params.classId ?? ""} />;
}
