export type ScoreFieldKey = "a" | "t1" | "t2" | "e";
export type ScoreRow = { a: string; t1: string; t2: string; e: string };

export const SCORE_FIELD_MAX: Record<ScoreFieldKey, number> = {
  a: 10,
  t1: 15,
  t2: 15,
  e: 60
};

const FIELDS: ScoreFieldKey[] = ["a", "t1", "t2", "e"];

export function isBlankScore(raw: string | undefined) {
  const t = (raw ?? "").trim();
  return t === "" || t === "-";
}

export function parseOptionalScore(raw: string | undefined, max: number): number | null {
  if (isBlankScore(raw)) return null;
  const n = Number(raw);
  if (Number.isNaN(n) || n < 0 || n > max) return Number.NaN;
  return n;
}

export function scoresFromRow(row: ScoreRow | undefined) {
  return {
    assignment: parseOptionalScore(row?.a, SCORE_FIELD_MAX.a),
    test_i: parseOptionalScore(row?.t1, SCORE_FIELD_MAX.t1),
    test_ii: parseOptionalScore(row?.t2, SCORE_FIELD_MAX.t2),
    exams: parseOptionalScore(row?.e, SCORE_FIELD_MAX.e)
  };
}

export function validateSubjectScores(
  subjects: { id: string }[],
  scores: Record<string, ScoreRow>
) {
  const invalidCells: string[] = [];
  let emptyCount = 0;
  let partialCount = 0;
  let invalidCount = 0;

  for (const s of subjects) {
    const parsed = FIELDS.map((key) => parseOptionalScore(scores[s.id]?.[key], SCORE_FIELD_MAX[key]));
    const blank = parsed.filter((v) => v === null).length;
    const invalid = parsed.filter((v) => typeof v === "number" && Number.isNaN(v)).length;
    const filled = 4 - blank - invalid;

    if (blank === 4 && invalid === 0) {
      emptyCount += 1;
      continue;
    }
    if (invalid > 0) invalidCount += 1;
    if (filled > 0 && blank > 0) partialCount += 1;
    FIELDS.forEach((key, index) => {
      const value = parsed[index];
      if (value === null || (typeof value === "number" && Number.isNaN(value))) {
        invalidCells.push(`${s.id}:${key}`);
      }
    });
  }

  const taken = subjects.length - emptyCount;
  let message: string | null = null;
  if (taken === 0) {
    message =
      "Enter scores for at least one subject. Leave a subject blank if it was not taken — it will not appear on the report.";
  } else if (partialCount && invalidCount) {
    message =
      "Some highlighted subjects are incomplete or have scores outside the allowed range. Fill every box in those subjects, or leave the whole subject empty.";
  } else if (partialCount) {
    message =
      "Some highlighted subjects are only partly filled. Complete every score in those subjects, or leave the whole subject empty if it was not taken.";
  } else if (invalidCount) {
    message =
      "Some highlighted scores are outside the allowed range. Correct them, or leave the whole subject empty if it was not taken.";
  }

  return { invalidCells, message };
}
