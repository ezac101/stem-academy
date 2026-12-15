import { cookies } from "next/headers";
import { getSettings, listTerms } from "./queries";
import { parseViewPeriod, VIEW_PERIOD_COOKIE, type ViewPeriod } from "./viewPeriod";

export async function getResolvedViewPeriod(): Promise<ViewPeriod> {
  const raw = (await cookies()).get(VIEW_PERIOD_COOKIE)?.value;
  if (raw) return parseViewPeriod(raw);
  const settings = await getSettings();
  if (!settings?.current_session_id) return {};
  const terms = await listTerms(settings.current_session_id);
  const term = terms.find((t) => t.id === settings.current_term_id);
  return {
    sessionId: settings.current_session_id,
    termName: term?.name
  };
}
