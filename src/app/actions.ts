"use server";

import { ADMIN_PASSWORD, createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE_SEC } from "@/lib/auth";
import {
  deletePupil,
  deleteReport,
  deleteSubject,
  ensureSession,
  getPupilRecord,
  listTerms,
  previewOrSaveReport,
  saveClassSuffixes,
  saveSettings,
  saveSubject,
  saveTerm,
  setTermNextBegins,
  updatePupil
} from "@/lib/queries";
import { isAllowedSessionLabel } from "@/lib/sessionLabels";
import { parseViewPeriod, VIEW_PERIOD_COOKIE } from "@/lib/viewPeriod";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ScoreInput } from "@/lib/types";

export async function loginAction(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const from = String(formData.get("from") ?? "");
  if (password !== ADMIN_PASSWORD) {
    return { ok: false as const, error: "Incorrect password." };
  }
  const token = await createSessionToken();
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE_SEC,
    path: "/"
  });
  redirect(from.startsWith("/") && !from.startsWith("/login") ? from : "/");
}

export async function logoutAction() {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  redirect("/login");
}

export type ResultEntryPayload = {
  full_name: string;
  pupil_no: string;
  class_id: string;
  session_label: string;
  term_name: string;
  number_in_class: number;
  times_opened: number;
  times_present: number;
  next_term_begins: string;
  teacher_comment: string;
  principal_comment: string;
  scores: ScoreInput[];
  pupil_id?: string;
  report_id?: string;
};

export async function getPupilRecordAction(id: string) {
  return getPupilRecord(id);
}

export async function updatePupilAction(
  id: string,
  form: { full_name: string; pupil_no: string; current_class_id: string }
) {
  await updatePupil(id, form);
  revalidatePath("/pupils");
  revalidatePath(`/pupils/${id}`);
}

function revalidateSettings() {
  revalidatePath("/settings");
  revalidatePath("/");
}

export async function saveSchoolAction(form: { name: string; footer_year: string }) {
  await saveSettings({ name: form.name, footer_year: form.footer_year });
  revalidateSettings();
}

export async function saveAcademicAction(form: {
  session_label: string;
  term_name: string;
  next_term_begins: string;
  times_opened: number;
}) {
  const label = form.session_label.trim();
  if (!isAllowedSessionLabel(label)) {
    throw new Error("That session is not available.");
  }
  const session = await ensureSession(label);
  const terms = await listTerms(session.id);
  const term = terms.find((t) => t.name === form.term_name);
  if (!term) throw new Error("Choose a term.");
  await saveSettings({
    current_session_id: session.id,
    current_term_id: term.id
  });
  await saveTerm({
    id: term.id,
    next_term_begins: form.next_term_begins,
    times_opened: form.times_opened
  });
  revalidateSettings();
}

export async function setViewPeriodAction(value: string) {
  const period = parseViewPeriod(value);
  const jar = await cookies();
  jar.set(VIEW_PERIOD_COOKIE, value || "all", {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365
  });
  if (period.sessionId && period.termName) {
    const terms = await listTerms(period.sessionId);
    const term = terms.find((t) => t.name === period.termName);
    if (term) {
      await saveSettings({
        current_session_id: period.sessionId,
        current_term_id: term.id
      });
    }
  }
  revalidatePath("/", "layout");
}

export async function saveGradeScaleAction(grade_scale: string) {
  await saveSettings({ grade_scale });
  revalidateSettings();
}

export async function previewReportAction(payload: ResultEntryPayload) {
  return previewOrSaveReport({ ...payload, persist: false });
}

export async function saveReportAction(payload: ResultEntryPayload) {
  const result = await previewOrSaveReport({
    ...payload,
    persist: true,
    pupil_id: payload.pupil_id,
    report_id: payload.report_id
  });
  revalidatePath("/reports");
  revalidatePath("/pupils");
  revalidatePath("/");
  if (payload.pupil_id) revalidatePath(`/pupils/${payload.pupil_id}`);
  if ("reportId" in result && result.reportId) revalidatePath(`/reports/${result.reportId}`);
  return result;
}

export async function saveNextTermBeginsAction(termId: string, reportId: string, value: string) {
  await setTermNextBegins(termId, value);
  revalidatePath(`/reports/${reportId}`);
}

export async function saveSubjectsAction(
  groupId: "grades" | "preparatory",
  rows: { id?: string; name: string }[],
  removeIds: string[]
) {
  for (const id of removeIds) {
    await deleteSubject(id);
  }
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!row.name.trim()) continue;
    await saveSubject({ id: row.id, group_id: groupId, name: row.name, sort_order: i + 1 });
  }
  revalidatePath("/settings");
  revalidatePath("/reports/new");
}

export async function deleteReportAction(id: string) {
  await deleteReport(id);
  revalidatePath("/reports");
  revalidatePath("/pupils");
  revalidatePath("/");
}

export async function deletePupilAction(id: string) {
  await deletePupil(id);
  revalidatePath("/pupils");
  revalidatePath("/reports");
  revalidatePath("/");
}

export async function saveClassSuffixesAction(rows: { id: string; suffix: string }[]) {
  await saveClassSuffixes(rows);
  revalidatePath("/settings");
  revalidatePath("/");
  revalidatePath("/reports");
  revalidatePath("/pupils");
  revalidatePath("/reports/new");
}
