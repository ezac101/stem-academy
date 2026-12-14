export type GradeBand = {
  grade: string;
  remark: string;
  min: number;
  max: number;
};

export const DEFAULT_GRADE_BANDS: GradeBand[] = [
  { grade: "A", remark: "EXCELLENT", min: 80, max: 100 },
  { grade: "B", remark: "VERY GOOD", min: 70, max: 79 },
  { grade: "C", remark: "GOOD", min: 60, max: 69 },
  { grade: "D", remark: "AVERAGE", min: 50, max: 59 },
  { grade: "E", remark: "WEAK", min: 0, max: 49 }
];

export function parseGradeBands(raw: string | null | undefined): GradeBand[] {
  if (!raw) return DEFAULT_GRADE_BANDS;
  try {
    const parsed = JSON.parse(raw) as GradeBand[];
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_GRADE_BANDS;
    return parsed.map((b) => ({
      grade: String(b.grade).trim().toUpperCase(),
      remark: String(b.remark).trim().toUpperCase(),
      min: Number(b.min),
      max: Number(b.max)
    }));
  } catch {
    return DEFAULT_GRADE_BANDS;
  }
}

export function gradeFromBands(score: number, bands: GradeBand[]) {
  const ordered = [...bands].sort((a, b) => b.min - a.min);
  for (const band of ordered) {
    if (score >= band.min && score <= band.max) {
      return { grade: band.grade, remark: band.remark };
    }
  }
  const fallback = ordered[ordered.length - 1];
  return { grade: fallback?.grade ?? "E", remark: fallback?.remark ?? "WEAK" };
}

export function formatGradeKey(bands: GradeBand[]) {
  return [...bands]
    .sort((a, b) => b.min - a.min)
    .map((b) => `${b.grade} = ${b.remark} (${b.min} - ${b.max})`)
    .join("  ");
}