export function formatClassName(name: string, suffix?: string | null) {
  const extra = (suffix ?? "").trim();
  return extra ? `${name} ${extra}` : name;
}

export const CLASS_NAME_SQL = `CASE WHEN TRIM(IFNULL(c.suffix, '')) = '' THEN c.name ELSE (c.name || ' ' || TRIM(c.suffix)) END`;
