export type Session = { id: string; label: string; is_current: number };
export type Term = {
  id: string;
  session_id: string;
  name: string;
  next_term_begins: string;
  times_opened: number;
};
export type ClassRow = { id: string; group_id: string; name: string; suffix: string; sort_order: number };
export type Subject = { id: string; group_id: string; name: string; sort_order: number };
export type Pupil = {
  id: string;
  full_name: string;
  pupil_no: string;
  current_class_id: string;
  created_at: string;
};
export type Settings = {
  id: number;
  name: string;
  footer_year: string;
  logo_url: string | null;
  current_session_id: string | null;
  current_term_id: string | null;
  grade_scale?: string;
};

export type ScoreInput = {
  subject_id: string;
  assignment: number | null;
  test_i: number | null;
  test_ii: number | null;
  exams: number | null;
};

export type ReportScore = {
  id: string;
  report_id: string;
  subject_id: string;
  assignment: number;
  test_i: number;
  test_ii: number;
  exams: number;
  ca_total: number;
  total: number;
  class_average: number;
  position: string;
  grade: string;
  remark: string;
  name?: string;
};
