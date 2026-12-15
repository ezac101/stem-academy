import { getResolvedViewPeriod } from "@/lib/periodServer";
import { dashboardStats, listSessions } from "@/lib/queries";
import { filterSessionsForUi } from "@/lib/sessionLabels";
import { periodLabel } from "@/lib/viewPeriod";
import DashboardScreen from "./DashboardScreen";

export default async function DashboardPage() {
  const period = await getResolvedViewPeriod();
  const [stats, sessions] = await Promise.all([dashboardStats(period), listSessions()]);
  const label = periodLabel(period, filterSessionsForUi(sessions));

  return (
    <DashboardScreen
      period={label}
      view={period}
      sessions={filterSessionsForUi(sessions)}
      values={[stats.pupils, stats.reports, stats.timesOpened]}
      recent={stats.recent}
    />
  );
}
