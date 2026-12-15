import { v4 as uuid } from "uuid";
import { getDb } from "./db";
import { ordinal, round1, round2 } from "./grades";
import { CLASS_NAME_SQL, formatClassName } from "./className";
import { displayPupilNo, storedPupilNo } from "./pupilNo";
import { gradeFromBands, parseGradeBands, type GradeBand } from "./gradeScale";
import type {
  ClassRow,
  Pupil,
  ReportScore,
  ScoreInput,
  Session,
  Settings,
  Subject,
  Term
} from "./types";

export async function getSettings() {
  const db = await getDb();
  return db.first<Settings>("SELECT * FROM school_settings WHERE id = 1");
}

export async function getGradeBands(): Promise<GradeBand[]> {
  const settings = await getSettings();
  return parseGradeBands(settings?.grade_scale);
}

export async function saveSettings(input: {
  name?: string;
  footer_year?: string;
  current_session_id?: string;
  current_term_id?: string;
  grade_scale?: string;
}) {
  const current = await getSettings();
  if (!current) throw new Error("School settings are missing.");
  const db = await getDb();
  await db.run(
    `UPDATE school_settings SET name = ?, footer_year = ?, current_session_id = ?, current_term_id = ?, grade_scale = ? WHERE id = 1`,
    [
      input.name ?? current.name,
      input.footer_year ?? current.footer_year,
      input.current_session_id ?? current.current_session_id,
      input.current_term_id ?? current.current_term_id,
      input.grade_scale ?? current.grade_scale ?? "[]"
    ]
  );
}

export async function saveSubject(input: { id?: string; group_id: string; name: string; sort_order: number }) {
  const db = await getDb();
  const name = input.name.trim();
  if (!name) throw new Error("Subject name is required.");
  if (input.id) {
    await db.run("UPDATE subjects SET name = ?, sort_order = ? WHERE id = ?", [name, input.sort_order, input.id]);
    return input.id;
  }
  const id = `sub_${input.group_id}_${uuid().slice(0, 8)}`;
  await db.run("INSERT INTO subjects (id, group_id, name, sort_order) VALUES (?, ?, ?, ?)", [
    id,
    input.group_id,
    name,
    input.sort_order
  ]);
  return id;
}

export async function deleteSubject(id: string) {
  const db = await getDb();
  const used = await db.first<{ n: number }>(
    "SELECT COUNT(*) AS n FROM report_scores WHERE subject_id = ?",
    [id]
  );
  if ((used?.n ?? 0) > 0) {
    throw new Error("Cannot remove a subject that already has saved results.");
  }
  await db.run("DELETE FROM subjects WHERE id = ?", [id]);
}

export async function listSessions() {
  const db = await getDb();
  return db.all<Session>("SELECT * FROM sessions ORDER BY label DESC");
}

export async function ensureSession(label: string) {
  const db = await getDb();
  const name = label.trim();
  if (!name) throw new Error("Session is required.");
  const existing = await db.first<Session>("SELECT * FROM sessions WHERE label = ?", [name]);
  if (existing) return existing;
  const id = `ses_${name.replace(/[^a-zA-Z0-9]+/g, "_")}_${uuid().slice(0, 8)}`;
  await db.run("INSERT INTO sessions (id, label, is_current) VALUES (?, ?, 0)", [id, name]);
  for (const termName of ["First", "Second", "Third"]) {
    await db.run(
      "INSERT INTO terms (id, session_id, name, next_term_begins, times_opened) VALUES (?, ?, ?, '', 0)",
      [`term_${id}_${termName.toLowerCase()}`, id, termName]
    );
  }
  const created = await db.first<Session>("SELECT * FROM sessions WHERE id = ?", [id]);
  if (!created) throw new Error("Could not create the session.");
  return created;
}

export async function setTermNextBegins(termId: string, nextTermBegins: string) {
  const db = await getDb();
  await db.run("UPDATE terms SET next_term_begins = ? WHERE id = ?", [nextTermBegins.trim(), termId]);
}

export async function listTerms(sessionId?: string) {
  const db = await getDb();
  if (sessionId) {
    return db.all<Term>("SELECT * FROM terms WHERE session_id = ? ORDER BY name", [sessionId]);
  }
  return db.all<Term>("SELECT * FROM terms ORDER BY name");
}

export async function saveTerm(term: Pick<Term, "id" | "next_term_begins" | "times_opened">) {
  const db = await getDb();
  await db.run("UPDATE terms SET next_term_begins = ?, times_opened = ? WHERE id = ?", [
    term.next_term_begins,
    term.times_opened,
    term.id
  ]);
}

export async function listClasses() {
  const db = await getDb();
  return db.all<ClassRow>("SELECT * FROM classes ORDER BY sort_order");
}

export async function saveClassSuffixes(rows: { id: string; suffix: string }[]) {
  const db = await getDb();
  for (const row of rows) {
    await db.run("UPDATE classes SET suffix = ? WHERE id = ?", [row.suffix.trim(), row.id]);
  }
}

export async function listSubjects(groupId: string) {
  const db = await getDb();
  return db.all<Subject>(
    "SELECT * FROM subjects WHERE group_id = ? ORDER BY sort_order",
    [groupId]
  );
}

export async function listAllSubjects() {
  const db = await getDb();
  return db.all<Subject>("SELECT * FROM subjects ORDER BY group_id, sort_order");
}

export async function listPupils(q?: string, classId?: string) {
  const db = await getDb();
  let sql = `SELECT p.*, ${CLASS_NAME_SQL} AS class_name, c.group_id
             FROM pupils p JOIN classes c ON c.id = p.current_class_id WHERE 1=1`;
  const binds: (string | number)[] = [];
  if (classId) {
    sql += " AND p.current_class_id = ?";
    binds.push(classId);
  }
  if (q) {
    sql += " AND (p.full_name LIKE ? OR p.pupil_no LIKE ?)";
    binds.push(`%${q}%`, `%${q}%`);
  }
  sql += " ORDER BY p.full_name";
  return db.all<Pupil & { class_name: string; group_id: string }>(sql, binds);
}

export async function getPupil(id: string) {
  const db = await getDb();
  return db.first<Pupil & { class_name: string; group_id: string }>(
    `SELECT p.*, ${CLASS_NAME_SQL} AS class_name, c.group_id
     FROM pupils p JOIN classes c ON c.id = p.current_class_id WHERE p.id = ?`,
    [id]
  );
}

function normalizePupilName(name: string) {
  return name.trim().toUpperCase();
}

export async function createPupil(input: {
  full_name: string;
  pupil_no: string;
  current_class_id: string;
}) {
  const db = await getDb();
  const id = uuid();
  await db.run(
    "INSERT INTO pupils (id, full_name, pupil_no, current_class_id, created_at) VALUES (?, ?, ?, ?, ?)",
    [
      id,
      normalizePupilName(input.full_name),
      storedPupilNo(input.pupil_no, id),
      input.current_class_id,
      new Date().toISOString()
    ]
  );
  return id;
}

export async function updatePupil(
  id: string,
  input: { full_name: string; pupil_no: string; current_class_id: string }
) {
  const db = await getDb();
  await db.run(
    "UPDATE pupils SET full_name = ?, pupil_no = ?, current_class_id = ? WHERE id = ?",
    [normalizePupilName(input.full_name), storedPupilNo(input.pupil_no, id), input.current_class_id, id]
  );
}

export async function deleteReport(id: string) {
  const db = await getDb();
  await db.batch([
    { sql: "DELETE FROM report_scores WHERE report_id = ?", binds: [id] },
    { sql: "DELETE FROM reports WHERE id = ?", binds: [id] }
  ]);
}

export async function deletePupil(id: string) {
  const db = await getDb();
  const reports = await db.all<{ id: string }>("SELECT id FROM reports WHERE pupil_id = ?", [id]);
  const statements = reports.flatMap((report) => [
    { sql: "DELETE FROM report_scores WHERE report_id = ?", binds: [report.id] },
    { sql: "DELETE FROM reports WHERE id = ?", binds: [report.id] }
  ]);
  statements.push({ sql: "DELETE FROM pupils WHERE id = ?", binds: [id] });
  await db.batch(statements);
}

export async function dashboardStats(filters: { sessionId?: string; termName?: string } = {}) {
  const db = await getDb();
  const binds: string[] = [];
  let periodSql = "";
  if (filters.sessionId) {
    periodSql += " AND r.session_id = ?";
    binds.push(filters.sessionId);
  }
  if (filters.termName) {
    periodSql += " AND t.name = ?";
    binds.push(filters.termName);
  }
  const filtered = Boolean(filters.sessionId || filters.termName);
  const pupils = filtered
    ? await db.first<{ n: number }>(
        `SELECT COUNT(DISTINCT r.pupil_id) AS n
         FROM reports r
         JOIN terms t ON t.id = r.term_id
         WHERE 1=1${periodSql}`,
        binds
      )
    : await db.first<{ n: number }>("SELECT COUNT(*) AS n FROM pupils");
  const reports = filtered
    ? await db.first<{ n: number }>(
        `SELECT COUNT(*) AS n FROM reports r JOIN terms t ON t.id = r.term_id WHERE 1=1${periodSql}`,
        binds
      )
    : await db.first<{ n: number }>("SELECT COUNT(*) AS n FROM reports");
  const recent = await db.all<{
    id: string;
    full_name: string;
    class_name: string;
    performance_percentage: number;
    performance_grade: string;
    updated_at: string;
  }>(
    `SELECT r.id, p.full_name, ${CLASS_NAME_SQL} AS class_name, r.performance_percentage, r.performance_grade, r.updated_at
     FROM reports r
     JOIN pupils p ON p.id = r.pupil_id
     JOIN classes c ON c.id = r.class_id
     JOIN terms t ON t.id = r.term_id
     WHERE 1=1${periodSql}
     ORDER BY r.updated_at DESC LIMIT 10`,
    binds
  );
  let timesOpened: number | null = null;
  if (filters.sessionId && filters.termName) {
    const term = await db.first<Term>(
      "SELECT * FROM terms WHERE session_id = ? AND name = ?",
      [filters.sessionId, filters.termName]
    );
    timesOpened = term?.times_opened ?? 0;
  }
  return { pupils: pupils?.n ?? 0, reports: reports?.n ?? 0, recent, timesOpened };
}

export async function listReports(filters: {
  classId?: string;
  sessionId?: string;
  termId?: string;
  termName?: string;
}) {
  const db = await getDb();
  let sql = `SELECT r.*, p.full_name, p.pupil_no, ${CLASS_NAME_SQL} AS class_name, s.label AS session_label, t.name AS term_name
             FROM reports r
             JOIN pupils p ON p.id = r.pupil_id
             JOIN classes c ON c.id = r.class_id
             JOIN sessions s ON s.id = r.session_id
             JOIN terms t ON t.id = r.term_id
             WHERE 1=1`;
  const binds: string[] = [];
  if (filters.classId) {
    sql += " AND r.class_id = ?";
    binds.push(filters.classId);
  }
  if (filters.sessionId) {
    sql += " AND r.session_id = ?";
    binds.push(filters.sessionId);
  }
  if (filters.termId) {
    sql += " AND r.term_id = ?";
    binds.push(filters.termId);
  } else if (filters.termName) {
    sql += " AND t.name = ?";
    binds.push(filters.termName);
  }
  sql += " ORDER BY r.updated_at DESC";
  return db.all(sql, binds);
}

export async function listReportsForPupil(pupilId: string) {
  const db = await getDb();
  return db.all<{
    id: string;
    class_name: string;
    session_label: string;
    term_name: string;
    grand_total: number;
    performance_percentage: number;
    performance_grade: string;
    number_in_class: number;
    times_present: number;
    times_absent: number;
    created_at: string;
  }>(
    `SELECT r.*, ${CLASS_NAME_SQL} AS class_name, s.label AS session_label, t.name AS term_name,
            t.times_opened, t.next_term_begins
     FROM reports r
     JOIN classes c ON c.id = r.class_id
     JOIN sessions s ON s.id = r.session_id
     JOIN terms t ON t.id = r.term_id
     WHERE r.pupil_id = ?
     ORDER BY r.updated_at DESC`,
    [pupilId]
  );
}

export async function getPupilRecord(pupilId: string) {
  const pupil = await getPupil(pupilId);
  if (!pupil) return null;
  const reports = await listReportsForPupil(pupilId);
  const db = await getDb();
  const withScores = [];
  for (const report of reports) {
    const scores = await db.all<ReportScore & { name: string }>(
      `SELECT rs.*, sub.name
       FROM report_scores rs JOIN subjects sub ON sub.id = rs.subject_id
       WHERE rs.report_id = ?
       ORDER BY sub.sort_order`,
      [report.id]
    );
    withScores.push({ ...report, scores });
  }
  return { pupil, reports: withScores };
}

export async function getReport(id: string) {
  const db = await getDb();
  const report = await db.first<{
    id: string;
    pupil_id: string;
    class_id: string;
    session_id: string;
    term_id: string;
    number_in_class: number;
    times_present: number;
    times_absent: number;
    grand_total: number;
    performance_percentage: number;
    performance_grade: string;
    status: string;
    created_at: string;
    updated_at: string;
    full_name: string;
    pupil_no: string;
    class_name: string;
    session_label: string;
    term_name: string;
    times_opened: number;
    next_term_begins: string;
    school_name: string;
    footer_year: string;
    teacher_comment?: string;
    principal_comment?: string;
  }>(
    `SELECT r.*, p.full_name, p.pupil_no, ${CLASS_NAME_SQL} AS class_name, s.label AS session_label,
            t.name AS term_name, t.times_opened, t.next_term_begins,
            st.name AS school_name, st.footer_year
     FROM reports r
     JOIN pupils p ON p.id = r.pupil_id
     JOIN classes c ON c.id = r.class_id
     JOIN sessions s ON s.id = r.session_id
     JOIN terms t ON t.id = r.term_id
     JOIN school_settings st ON st.id = 1
     WHERE r.id = ?`,
    [id]
  );
  if (!report) return null;
  const scores = await db.all<ReportScore & { name: string }>(
    `SELECT rs.*, sub.name
     FROM report_scores rs JOIN subjects sub ON sub.id = rs.subject_id
     WHERE rs.report_id = ?
     ORDER BY sub.sort_order`,
    [id]
  );
  return { ...report, scores };
}

export async function upsertPupil(input: {
  full_name: string;
  pupil_no: string;
  current_class_id: string;
}) {
  const db = await getDb();
  const number = displayPupilNo(input.pupil_no);
  const existing = number
    ? await db.first<Pupil>("SELECT * FROM pupils WHERE pupil_no = ?", [number])
    : null;
  if (existing) {
    await db.run(
      "UPDATE pupils SET full_name = ?, current_class_id = ? WHERE id = ?",
      [normalizePupilName(input.full_name), input.current_class_id, existing.id]
    );
    return existing.id;
  }
  return createPupil(input);
}

export async function previewOrSaveReport(input: {
  full_name: string;
  pupil_no: string;
  class_id: string;
  session_label: string;
  term_name: string;
  number_in_class: number;
  times_opened: number;
  times_present: number;
  next_term_begins?: string;
  teacher_comment?: string;
  principal_comment?: string;
  scores: ScoreInput[];
  persist: boolean;
  pupil_id?: string;
  report_id?: string;
}) {
  const teacherComment = (input.teacher_comment ?? "").trim();
  const principalComment = (input.principal_comment ?? "").trim();
  const db = await getDb();
  const klass = await db.first<ClassRow>("SELECT * FROM classes WHERE id = ?", [input.class_id]);
  const session = await ensureSession(input.session_label);
  const term = await db.first<Term>(
    "SELECT * FROM terms WHERE session_id = ? AND name = ?",
    [session.id, input.term_name]
  );
  if (!klass || !term) throw new Error("Class or term was not found.");
  if (!input.full_name.trim()) {
    throw new Error("Name of Pupil is required.");
  }
  if (input.times_present > input.times_opened) {
    throw new Error("Times Present cannot be more than Times Opened.");
  }

  const bands = await getGradeBands();
  const subjects = await listSubjects(klass.group_id);
  const byId = new Map(input.scores.map((s) => [s.subject_id, s]));
  const computed: {
    subject_id: string;
    name: string;
    assignment: number;
    test_i: number;
    test_ii: number;
    exams: number;
    ca_total: number;
    total: number;
    grade: string;
    remark: string;
    class_average: number;
    position: string;
  }[] = [];
  for (const subject of subjects) {
    const row = byId.get(subject.id);
    const values = [row?.assignment, row?.test_i, row?.test_ii, row?.exams];
    const filled = values.filter((v) => v != null && !Number.isNaN(v)).length;
    if (filled === 0) continue;
    if (filled < 4) {
      throw new Error(
        `Complete every score for ${subject.name}, or leave that subject empty if it was not taken.`
      );
    }
    const assignment = requireScore(row!.assignment as number, `${subject.name} assignment`, 10);
    const test_i = requireScore(row!.test_i as number, `${subject.name} Test I`, 15);
    const test_ii = requireScore(row!.test_ii as number, `${subject.name} Test II`, 15);
    const exams = requireScore(row!.exams as number, `${subject.name} exams`, 60);
    const ca_total = round1(assignment + test_i + test_ii);
    const total = round1(ca_total + exams);
    const graded = gradeFromBands(total, bands);
    computed.push({
      subject_id: subject.id,
      name: subject.name,
      assignment,
      test_i,
      test_ii,
      exams,
      ca_total,
      total,
      grade: graded.grade,
      remark: graded.remark,
      class_average: 0,
      position: ""
    });
  }
  if (!computed.length) {
    throw new Error("Enter scores for at least one subject. Leave unused subjects empty.");
  }

  let pupilId = input.pupil_id ?? "";
  if (input.persist) {
    if (pupilId) {
      await updatePupil(pupilId, {
        full_name: input.full_name,
        pupil_no: input.pupil_no,
        current_class_id: input.class_id
      });
    } else {
      pupilId = await upsertPupil({
        full_name: input.full_name,
        pupil_no: input.pupil_no,
        current_class_id: input.class_id
      });
    }
    await db.run("UPDATE terms SET times_opened = ?, next_term_begins = ? WHERE id = ?", [
      input.times_opened,
      (input.next_term_begins ?? term.next_term_begins ?? "").trim(),
      term.id
    ]);
  } else {
    const number = displayPupilNo(input.pupil_no);
    const existingPupil = number
      ? await db.first<Pupil>("SELECT * FROM pupils WHERE pupil_no = ?", [number])
      : null;
    pupilId = existingPupil?.id ?? "";
  }

  const existing = await db.all<{ subject_id: string; total: number }>(
    `SELECT rs.subject_id, rs.total FROM report_scores rs
     JOIN reports r ON r.id = rs.report_id
     WHERE r.class_id = ? AND r.session_id = ? AND r.term_id = ? AND r.pupil_id != ?`,
    [input.class_id, session.id, term.id, pupilId || "__none__"]
  );
  const grouped: Record<string, number[]> = {};
  for (const row of existing) {
    (grouped[row.subject_id] ??= []).push(row.total);
  }
  for (const score of computed) {
    const totals = [...(grouped[score.subject_id] ?? []), score.total];
    const average = totals.reduce((a, b) => a + b, 0) / totals.length;
    const rank = totals.filter((t) => t > score.total).length + 1;
    score.class_average = round1(average);
    score.position = ordinal(rank);
  }

  const grand_total = round1(computed.reduce((sum, s) => sum + s.total, 0));
  const performance_percentage = round2(grand_total / computed.length);
  const performance = gradeFromBands(performance_percentage, bands);
  const times_absent = input.times_opened - input.times_present;

  if (!input.persist) {
    return {
      pupil: { full_name: normalizePupilName(input.full_name), pupil_no: displayPupilNo(input.pupil_no) },
      class_name: formatClassName(klass.name, klass.suffix),
      term: { ...term, times_opened: input.times_opened },
      grand_total,
      performance_percentage,
      performance_grade: performance.grade,
      performance_remark: performance.remark,
      times_absent,
      times_opened: input.times_opened,
      scores: computed
    };
  }

  const existingById = input.report_id
    ? await db.first<{ id: string }>("SELECT id FROM reports WHERE id = ?", [input.report_id])
    : null;
  const byPupilTerm = await db.first<{ id: string }>(
    "SELECT id FROM reports WHERE pupil_id = ? AND session_id = ? AND term_id = ?",
    [pupilId, session.id, term.id]
  );
  const existingReport = existingById ?? byPupilTerm;
  const reportId = existingReport?.id ?? uuid();
  if (existingById && byPupilTerm && byPupilTerm.id !== existingById.id) {
    await db.batch([
      { sql: "DELETE FROM report_scores WHERE report_id = ?", binds: [byPupilTerm.id] },
      { sql: "DELETE FROM reports WHERE id = ?", binds: [byPupilTerm.id] }
    ]);
  }
  const now = new Date().toISOString();

  await db.batch([
    existingReport
      ? {
          sql: `UPDATE reports SET class_id=?, session_id=?, term_id=?, number_in_class=?, times_present=?, times_absent=?,
                grand_total=?, performance_percentage=?, performance_grade=?, teacher_comment=?, principal_comment=?,
                status='saved', updated_at=?
                WHERE id=?`,
          binds: [
            input.class_id,
            session.id,
            term.id,
            input.number_in_class,
            input.times_present,
            times_absent,
            grand_total,
            performance_percentage,
            performance.grade,
            teacherComment,
            principalComment,
            now,
            reportId
          ]
        }
      : {
          sql: `INSERT INTO reports (id, pupil_id, class_id, session_id, term_id, number_in_class, times_present, times_absent,
                grand_total, performance_percentage, performance_grade, teacher_comment, principal_comment, status, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'saved', ?, ?)`,
          binds: [
            reportId,
            pupilId,
            input.class_id,
            session.id,
            term.id,
            input.number_in_class,
            input.times_present,
            times_absent,
            grand_total,
            performance_percentage,
            performance.grade,
            teacherComment,
            principalComment,
            now,
            now
          ]
        },
    { sql: "DELETE FROM report_scores WHERE report_id = ?", binds: [reportId] },
    ...computed.map((score) => ({
      sql: `INSERT INTO report_scores (id, report_id, subject_id, assignment, test_i, test_ii, exams, ca_total, total, class_average, position, grade, remark)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      binds: [
        uuid(),
        reportId,
        score.subject_id,
        score.assignment,
        score.test_i,
        score.test_ii,
        score.exams,
        score.ca_total,
        score.total,
        score.class_average,
        score.position,
        score.grade,
        score.remark
      ]
    }))
  ]);

  await refreshClassStats(input.class_id, term.id);
  return { reportId };
}

async function refreshClassStats(classId: string, termId: string) {
  const db = await getDb();
  const rows = await db.all<{ id: string; subject_id: string; total: number }>(
    `SELECT rs.id, rs.subject_id, rs.total
     FROM report_scores rs JOIN reports r ON r.id = rs.report_id
     WHERE r.class_id = ? AND r.term_id = ?`,
    [classId, termId]
  );
  const groups: Record<string, typeof rows> = {};
  for (const row of rows) (groups[row.subject_id] ??= []).push(row);
  const updates = [];
  for (const subjectId of Object.keys(groups)) {
    const list = groups[subjectId];
    const average = round1(list.reduce((s, r) => s + r.total, 0) / list.length);
    for (const item of list) {
      const rank = list.filter((o) => o.total > item.total).length + 1;
      updates.push({
        sql: "UPDATE report_scores SET class_average = ?, position = ? WHERE id = ?",
        binds: [average, ordinal(rank), item.id]
      });
    }
  }
  if (updates.length) await db.batch(updates);
}

function requireScore(value: number, label: string, max: number) {
  if (Number.isNaN(value) || value < 0 || value > max) {
    throw new Error(`${label} must be from 0 to ${max}.`);
  }
  return round1(value);
}
