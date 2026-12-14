import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const dataDir = path.join(root, "data");
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, "stem.sqlite");
const db = new Database(dbPath);
db.pragma("foreign_keys = ON");

const sql = fs.readFileSync(path.join(root, "migrations/0001_init.sql"), "utf8");
db.exec(sql);

const sessionId = "ses_2024_2025";
const terms = [
  ["term_2024_1", "First", ""],
  ["term_2024_2", "Second", "20TH APRIL 2025"],
  ["term_2024_3", "Third", ""]
];

db.prepare(
  "INSERT OR IGNORE INTO sessions (id, label, is_current) VALUES (?, ?, 1)"
).run(sessionId, "2024/2025");

for (const [id, name, next] of terms) {
  db.prepare(
    "INSERT OR IGNORE INTO terms (id, session_id, name, next_term_begins, times_opened) VALUES (?, ?, ?, ?, ?)"
  ).run(id, sessionId, name, next, name === "Second" ? 122 : 0);
}

db.prepare("INSERT OR IGNORE INTO class_groups (id, label) VALUES (?, ?)").run(
  "grades",
  "Grades"
);
db.prepare("INSERT OR IGNORE INTO class_groups (id, label) VALUES (?, ?)").run(
  "preparatory",
  "Preparatory"
);

const classes = [
  ["cls_g1", "grades", "GRADE 1", 1],
  ["cls_g2", "grades", "GRADE 2", 2],
  ["cls_g3", "grades", "GRADE 3", 3],
  ["cls_g4", "grades", "GRADE 4", 4],
  ["cls_g5", "grades", "GRADE 5", 5],
  ["cls_p1", "preparatory", "PREP 1", 11],
  ["cls_p2", "preparatory", "PREP 2", 12],
  ["cls_p3", "preparatory", "PREP 3", 13]
];
for (const row of classes) {
  db.prepare(
    "INSERT OR IGNORE INTO classes (id, group_id, name, sort_order) VALUES (?, ?, ?, ?)"
  ).run(...row);
}

const gradeSubjects = [
  "Basic Science",
  "Computer",
  "Creative Art",
  "English Language",
  "Islamic Studies",
  "Literature In English",
  "Mathematics",
  "Quantitative Reasoning",
  "Qur'an",
  "Phonics",
  "Verbal Reasoning",
  "Home Economics",
  "Basic English",
  "R.N.V",
  "Writing Skills"
];
const prepSubjects = [
  "Qur'an",
  "العربية",
  "Identifications of Letter/Alphabets",
  "Colouring/Art",
  "Verbal Skills",
  "Quantitative Skills",
  "Social Studies",
  "Manner",
  "Identification of Numbers",
  "Health Habit",
  "Nursery Science",
  "Rhymes",
  "Phonics",
  "Writing"
];

function slug(group, name, i) {
  return `${group}_${i}_${name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`.slice(0, 64);
}

gradeSubjects.forEach((name, i) => {
  db.prepare(
    "INSERT OR IGNORE INTO subjects (id, group_id, name, sort_order) VALUES (?, ?, ?, ?)"
  ).run(slug("g", name, i), "grades", name, i + 1);
});
prepSubjects.forEach((name, i) => {
  db.prepare(
    "INSERT OR IGNORE INTO subjects (id, group_id, name, sort_order) VALUES (?, ?, ?, ?)"
  ).run(slug("p", name, i), "preparatory", name, i + 1);
});

db.prepare(
  `INSERT OR IGNORE INTO school_settings (id, name, footer_year, current_session_id, current_term_id)
   VALUES (1, 'STEM ACADEMY JOS', '1445 [2024]', ?, ?)`
).run(sessionId, "term_2024_2");

console.log("Migrated", dbPath);
db.close();
