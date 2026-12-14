const ANON_PREFIX = "_anon_";

export function displayPupilNo(value: string | null | undefined) {
  const raw = (value ?? "").trim();
  if (!raw || raw.startsWith(ANON_PREFIX)) return "";
  return raw;
}

export function storedPupilNo(value: string, fallbackId: string) {
  const raw = value.trim();
  return raw || `${ANON_PREFIX}${fallbackId}`;
}