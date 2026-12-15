export const VIEW_PERIOD_COOKIE = "stem_view_period";
export const ALL_FILTER = "all";
export const TERM_NAMES = ["First", "Second", "Third"] as const;

export type ViewPeriod = {
  sessionId?: string;
  termName?: string;
};

export function serializeViewPeriod(period: ViewPeriod) {
  if (!period.sessionId && !period.termName) return ALL_FILTER;
  return `${period.sessionId ?? ALL_FILTER}|${period.termName ?? ALL_FILTER}`;
}

export function parseViewPeriod(raw?: string | null): ViewPeriod {
  if (!raw || raw === ALL_FILTER) return {};
  const [sessionId, termName] = raw.split("|");
  return {
    sessionId: sessionId && sessionId !== ALL_FILTER ? sessionId : undefined,
    termName: termName && termName !== ALL_FILTER ? termName : undefined
  };
}

export function resolveQueryFilter(urlValue: string | undefined, globalValue?: string) {
  if (urlValue === ALL_FILTER) return undefined;
  if (urlValue) return urlValue;
  return globalValue;
}

export function periodLabel(
  period: ViewPeriod,
  sessions: { id: string; label: string }[]
) {
  if (!period.sessionId && !period.termName) return "All sessions & terms";
  const session = sessions.find((s) => s.id === period.sessionId)?.label;
  if (period.sessionId && period.termName) {
    return `${session ?? "Session"} · ${period.termName} Term`;
  }
  if (period.sessionId) return `${session ?? "Session"} · All terms`;
  return `All sessions · ${period.termName} Term`;
}
