import { getResolvedViewPeriod } from "@/lib/periodServer";
import { listClasses, listReports, listSessions } from "@/lib/queries";
import { filterSessionsForUi } from "@/lib/sessionLabels";
import { resolveQueryFilter } from "@/lib/viewPeriod";
import { Suspense } from "react";
import ReportsLoading from "./loading";
import ReportsTable from "./ReportsTable";

export default async function ReportsPage({
  searchParams
}: {
  searchParams: Promise<{ classId?: string; sessionId?: string; termName?: string; termId?: string }>;
}) {
  const params = await searchParams;
  const period = await getResolvedViewPeriod();
  const filters = {
    classId: params.classId,
    sessionId: resolveQueryFilter(params.sessionId, period.sessionId),
    termName: resolveQueryFilter(params.termName, period.termName)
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
