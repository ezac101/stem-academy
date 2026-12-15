import AppShell from "@/components/AppShell";
import { getResolvedViewPeriod } from "@/lib/periodServer";
import { listSessions } from "@/lib/queries";
import { filterSessionsForUi } from "@/lib/sessionLabels";

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const [sessions, period] = await Promise.all([listSessions(), getResolvedViewPeriod()]);
  return (
    <AppShell sessions={filterSessionsForUi(sessions)} period={period}>
      {children}
    </AppShell>
  );
}