const EXCLUDED_SESSIONS = new Set(["2023/2024", "2024/2025"]);

export const DEFAULT_SESSION_LABEL = "2025/2026";

export const FUTURE_SESSION_LABELS = ["2025/2026", "2026/2027", "2027/2028", "2028/2029"];

export function isAllowedSessionLabel(label: string) {
  return !EXCLUDED_SESSIONS.has(label);
}

function sessionStartYear(label: string) {
  const match = label.match(/^(\d{4})/);
  return match ? Number(match[1]) : 0;
}

export function sortSessionLabels(labels: string[]) {
  return [...new Set(labels)]
    .filter((label) => !EXCLUDED_SESSIONS.has(label))
    .sort((a, b) => sessionStartYear(b) - sessionStartYear(a));
}

export function buildSessionLabelOptions(dbLabels: string[]) {
  return sortSessionLabels([...dbLabels, ...FUTURE_SESSION_LABELS]);
}

export function filterSessionsForUi<T extends { label: string }>(sessions: T[]) {
  const seen = new Set<string>();
  return [...sessions]
    .filter((s) => {
      if (EXCLUDED_SESSIONS.has(s.label) || seen.has(s.label)) return false;
      seen.add(s.label);
      return true;
    })
    .sort((a, b) => sessionStartYear(b.label) - sessionStartYear(a.label));
}