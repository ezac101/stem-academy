import { filterSessionsForUi } from "@/lib/sessionLabels";
import { listClasses, listReports, listSessions, listTerms } from "@/lib/queries";
import ReportsTable from "./ReportsTable";

export default async function ReportsPage({
  searchParams
}: {
  searchParams: Promise<{ classId?: string; sessionId?: string; termId?: string }>;
}) {
  const params = await searchParams;
  const [reports, classes, sessions, terms] = await Promise.all([
    listReports(params),
    listClasses(),
    listSessions(),
    listTerms()
  ]);
  return (
    <ReportsTable
      reports={reports as never[]}
      classes={classes}
      sessions={filterSessionsForUi(sessions)}
      terms={terms}
      filters={params}
    />
  );
}
