CREATE TABLE IF NOT EXISTS school_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT NOT NULL,
  footer_year TEXT NOT NULL,
  logo_url TEXT,
  current_session_id TEXT,
  current_term_id TEXT
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL UNIQUE,
  is_current INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS terms (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES sessions(id),
  name TEXT NOT NULL,
  next_term_begins TEXT NOT NULL DEFAULT '',
  times_opened INTEGER NOT NULL DEFAULT 0,
  UNIQUE (session_id, name)
);

CREATE TABLE IF NOT EXISTS class_groups (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS classes (
  id TEXT PRIMARY KEY,
  group_id TEXT NOT NULL REFERENCES class_groups(id),
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS subjects (
  id TEXT PRIMARY KEY,
  group_id TEXT NOT NULL REFERENCES class_groups(id),
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  UNIQUE (group_id, name)
);

CREATE TABLE IF NOT EXISTS pupils (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  pupil_no TEXT NOT NULL UNIQUE,
  current_class_id TEXT NOT NULL REFERENCES classes(id),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pupils_class ON pupils(current_class_id);
CREATE INDEX IF NOT EXISTS idx_pupils_name ON pupils(full_name);

CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  pupil_id TEXT NOT NULL REFERENCES pupils(id),
  class_id TEXT NOT NULL REFERENCES classes(id),
  session_id TEXT NOT NULL REFERENCES sessions(id),
  term_id TEXT NOT NULL REFERENCES terms(id),
  number_in_class INTEGER NOT NULL,
  times_present INTEGER NOT NULL,
  times_absent INTEGER NOT NULL,
  grand_total REAL NOT NULL,
  performance_percentage REAL NOT NULL,
  performance_grade TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'saved',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (pupil_id, term_id)
);

CREATE INDEX IF NOT EXISTS idx_reports_class_term ON reports(class_id, term_id);
CREATE INDEX IF NOT EXISTS idx_reports_pupil ON reports(pupil_id);

CREATE TABLE IF NOT EXISTS report_scores (
  id TEXT PRIMARY KEY,
  report_id TEXT NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  subject_id TEXT NOT NULL REFERENCES subjects(id),
  assignment REAL NOT NULL,
  test_i REAL NOT NULL,
  test_ii REAL NOT NULL,
  exams REAL NOT NULL,
  ca_total REAL NOT NULL,
  total REAL NOT NULL,
  class_average REAL NOT NULL DEFAULT 0,
  position TEXT NOT NULL DEFAULT '',
  grade TEXT NOT NULL,
  remark TEXT NOT NULL,
  UNIQUE (report_id, subject_id)
);

CREATE INDEX IF NOT EXISTS idx_scores_subject ON report_scores(subject_id);
CREATE INDEX IF NOT EXISTS idx_scores_report ON report_scores(report_id);
