import { filterSessionsForUi } from "@/lib/sessionLabels";
import { listClasses, listReports, listSessions } from "@/lib/queries";
import { Suspense } from "react";
import ReportsLoading from "./loading";
import ReportsTable from "./ReportsTable";

export default async function ReportsPage({
  searchParams
}: {
  searchParams: Promise<{ classId?: string; sessionId?: string; termName?: string; termId?: string }>;
}) {
  const params = await searchParams;
  const filters = {
    classId: params.classId,
    sessionId: params.sessionId,
    termName: params.termName
  };
  const [reports, classes, sessions] = await Promise.all([
    listReports(
      params.termId && !params.termName ? { ...filters, termId: params.termId } : filters
    ),
    listClasses(),
    listSessions()
  ]);
  return (
    <Suspense fallback={<ReportsLoading />}>
      <ReportsTable
        reports={reports as never[]}
        classes={classes}
        sessions={filterSessionsForUi(sessions)}
        filters={filters}
      />
    </Suspense>
  );
}
