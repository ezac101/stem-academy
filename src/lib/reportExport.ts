export function buildReportExportFilename(fullName: string, sessionLabel: string, className: string) {
  const clean = (value: string) =>
    value
      .trim()
      .replace(/\//g, "-")
      .replace(/[^\w-]+/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "");
  return `${clean(fullName)}_${clean(sessionLabel)}_${clean(className)}`;
}