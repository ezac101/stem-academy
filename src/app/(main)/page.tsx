import { dashboardStats, getSettings, listSessions, listTerms } from "@/lib/queries";
import DashboardScreen from "./DashboardScreen";

export default async function DashboardPage() {
  const [stats, settings, sessions, terms] = await Promise.all([
    dashboardStats(),
    getSettings(),
    listSessions(),
    listTerms()
  ]);
  const session = sessions.find((s) => s.id === settings?.current_session_id);
  const term = terms.find((t) => t.id === settings?.current_term_id);
  const period = [session?.label, term ? `${term.name} Term` : null].filter(Boolean).join(" · ");

  return (
    <DashboardScreen
      period={period}
      values={[stats.pupils, stats.reports, term?.times_opened ?? 0]}
      recent={stats.recent}
    />
  );
}
