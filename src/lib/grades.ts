export function round1(value: number) {
  return Math.round(value * 10) / 10;
}

export function round2(value: number) {
  return Math.round(value * 100) / 100;
}

export function gradeFor(score: number) {
  if (score >= 80) return { grade: "A", remark: "EXCELLENT" };
  if (score >= 70) return { grade: "B", remark: "VERY GOOD" };
  if (score >= 60) return { grade: "C", remark: "GOOD" };
  if (score >= 50) return { grade: "D", remark: "AVERAGE" };
  return { grade: "E", remark: "WEAK" };
}

export function ordinal(n: number) {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

import { DEFAULT_GRADE_BANDS, formatGradeKey } from "./gradeScale";

export const GRADE_KEY = formatGradeKey(DEFAULT_GRADE_BANDS);
