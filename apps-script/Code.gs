/**
 * Stem Academy term report entry.
 *
 * Paste over Code.gs. Do not wrap this file in myFunction.
 * HTML file name must be Form.
 *
 * Pupils Record     — one row per pupil (header, attendance, totals)
 * Subject Results   — one row per subject, with calculated columns
 *
 * Calculated from the report sheet:
 *   CA Total = Assignment + Test I + Test II
 *   Total = CA Total + Exams
 *   Grand Total = sum of subject Totals
 *   Performance Percentage = Grand Total / (subjects × 100) × 100
 *   Grade / remark from the key on the sheet (A 80–100 … E 0–49)
 *   Class Average = mean Total for that subject in the same class and session
 *   Position = rank of this Total among those classmates
 *
 * Link a Google Doc later with Student entry → Link report template.
 * Tags: {{Name of Pupil}} {{Class}} {{Performance Percentage}} {{No. in Class}}
 * {{Performance Grade}} {{Pupil's No.}} {{Session}} {{Next Term Begins}}
 * {{Times Opened}} {{Times Present}} {{Times Absent}} {{Grand Total}}
 * and, for each subject, {{Basic Science Total}}, {{Basic Science Grade}}, and the
 * same pattern for Assignment, Test I, Test II, CA Total, Exams, Class Average,
 * Position, and Remark.
 */

const PUPILS_SHEET = 'Pupils Record';
const RESULTS_SHEET = 'Subject Results';
const REPORTS_FOLDER = 'Student Reports';
const TEMPLATE_PROP = 'REPORT_TEMPLATE_ID';

const GRADE_SUBJECTS = [
  'Basic Science',
  'Computer',
  'Creative Art',
  'English Language',
  'Islamic Studies',
  'Literature In English',
  'Mathematics',
  'Quantitative Reasoning',
  "Qur'an",
  'Phonics',
  'Verbal Reasoning',
  'Home Economics',
  'Basic English',
  'R.N.V',
  'Writing Skills'
];

const PREP_SUBJECTS = [
  "Qur'an",
  'العربية',
  'Identifications of Letter/Alphabets',
  'Colouring/Art',
  'Verbal Skills',
  'Quantitative Skills',
  'Social Studies',
  'Manner',
  'Identification of Numbers',
  'Health Habit',
  'Nursery Science',
  'Rhymes',
  'Phonics',
  'Writing'
];

const PUPIL_HEADERS = [
  'Record ID',
  'Name of Pupil',
  'Class Group',
  'Class',
  'Session',
  "Pupil's No.",
  'No. in Class',
  'Next Term Begins',
  'Times Opened',
  'Times Present',
  'Times Absent',
  'Grand Total',
  'Performance Percentage',
  'Performance Grade',
  'Submitted At',
  'Report File'
];

const RESULT_HEADERS = [
  'Record ID',
  'Name of Pupil',
  'Class',
  'Session',
  'Subject',
  'Assignment',
  'Test I',
  'Test II',
  'CA Total',
  'Exams',
  'Total',
  'Class Average',
  'Position',
  'Grade',
  'Remark'
];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Student entry')
    .addItem('Add pupil report', 'showStudentForm')
    .addSeparator()
    .addItem('Generate report for selected pupil', 'generateReportForSelected')
    .addItem('Generate reports for all pupils', 'generateReportsForAll')
    .addItem('Link report template', 'linkReportTemplate')
    .addItem('Open report template', 'openReportTemplate')
    .addToUi();
}

function showStudentForm() {
  const html = HtmlService.createHtmlOutputFromFile('Form')
    .setWidth(980)
    .setHeight(680);
  SpreadsheetApp.getUi().showModalDialog(html, 'Pupil report');
}

function getFormConfig() {
  return {
    groups: [
      { id: 'Grades', label: 'Grades', detail: 'GRADE 1–5', classes: ['GRADE 1', 'GRADE 2', 'GRADE 3', 'GRADE 4', 'GRADE 5'], subjects: GRADE_SUBJECTS },
      { id: 'Preparatory', label: 'Preparatory', detail: 'PREP 1–3', classes: ['PREP 1', 'PREP 2', 'PREP 3'], subjects: PREP_SUBJECTS }
    ],
    max: { assignment: 10, test1: 15, test2: 15, exams: 60 }
  };
}

function previewReport(entry) {
  const prepared = prepareReport_(entry, false);
  return publicReport_(prepared);
}

function saveStudent(entry) {
  const prepared = prepareReport_(entry, true);
  const pupils = getOrCreateSheet_(PUPILS_SHEET, PUPIL_HEADERS);
  const results = getOrCreateSheet_(RESULTS_SHEET, RESULT_HEADERS);
  const submittedAt = new Date();

  pupils.appendRow([
    prepared.recordId,
    prepared.name,
    prepared.classGroup,
    prepared.className,
    prepared.session,
    prepared.pupilNo,
    prepared.numberInClass,
    prepared.nextTermBegins,
    prepared.timesOpened,
    prepared.timesPresent,
    prepared.timesAbsent,
    prepared.grandTotal,
    prepared.performancePercentage,
    prepared.performanceGrade,
    submittedAt,
    ''
  ]);

  prepared.subjects.forEach(function (subject) {
    results.appendRow([
      prepared.recordId,
      prepared.name,
      prepared.className,
      prepared.session,
      subject.subject,
      subject.assignment,
      subject.test1,
      subject.test2,
      subject.caTotal,
      subject.exams,
      subject.total,
      subject.classAverage,
      subject.position,
      subject.grade,
      subject.remark
    ]);
  });

  refreshClassStats_(prepared.className, prepared.session);
  return { ok: true, recordId: prepared.recordId };
}

function generateReportForSelected() {
  const sheet = SpreadsheetApp.getActiveSheet();
  if (sheet.getName() !== PUPILS_SHEET) {
    throwUi_('Select a pupil row on the "' + PUPILS_SHEET + '" sheet first.');
    return;
  }
  const row = sheet.getActiveCell().getRow();
  if (row < 2) {
    throwUi_('Select a pupil row, not the header.');
    return;
  }
  const recordId = String(sheet.getRange(row, 1).getValue() || '').trim();
  if (!recordId) {
    throwUi_('The selected row has no Record ID.');
    return;
  }
  const file = buildReport_(recordId);
  sheet.getRange(row, PUPIL_HEADERS.length).setValue(file.getUrl());
  SpreadsheetApp.getUi().alert('Report saved: ' + file.getName());
}

function generateReportsForAll() {
  const sheet = getOrCreateSheet_(PUPILS_SHEET, PUPIL_HEADERS);
  const last = sheet.getLastRow();
  if (last < 2) {
    throwUi_('There are no pupils to report on yet.');
    return;
  }
  const ids = sheet.getRange(2, 1, last - 1, 1).getValues();
  let count = 0;
  ids.forEach(function (row, index) {
    const recordId = String(row[0] || '').trim();
    if (!recordId) return;
    const file = buildReport_(recordId);
    sheet.getRange(index + 2, PUPIL_HEADERS.length).setValue(file.getUrl());
    count++;
  });
  SpreadsheetApp.getUi().alert(count + ' report' + (count === 1 ? '' : 's') + ' saved to the "' + REPORTS_FOLDER + '" folder in Drive.');
}

function linkReportTemplate() {
  const ui = SpreadsheetApp.getUi();
  const response = ui.prompt(
    'Link report template',
    'Paste the Google Doc link. Use tags such as {{Name of Pupil}}, {{Class}}, {{Grand Total}}, and {{Basic Science Total}}.',
    ui.ButtonSet.OK_CANCEL
  );
  if (response.getSelectedButton() !== ui.Button.OK) return;
  const id = extractDocId_(response.getResponseText());
  const doc = DocumentApp.openById(id);
  PropertiesService.getDocumentProperties().setProperty(TEMPLATE_PROP, doc.getId());
  ui.alert('Reports will use "' + doc.getName() + '".');
}

function openReportTemplate() {
  const id = PropertiesService.getDocumentProperties().getProperty(TEMPLATE_PROP);
  if (!id) {
    throwUi_('No template is linked yet. Use Student entry → Link report template after the Google Doc is ready.');
    return;
  }
  const doc = DocumentApp.openById(id);
  const html = HtmlService.createHtmlOutput(
    '<p style="font-family:Arial,sans-serif"><a target="_blank" href="' + doc.getUrl() + '">Open the report template</a></p>'
  ).setWidth(360).setHeight(80);
  SpreadsheetApp.getUi().showModalDialog(html, 'Report template');
}

function prepareReport_(entry, assignId) {
  const name = clean_(entry.name);
  const classGroup = clean_(entry.classGroup);
  const className = clean_(entry.className);
  const session = clean_(entry.session);
  const pupilNo = clean_(entry.pupilNo);
  const nextTermBegins = clean_(entry.nextTermBegins);
  const numberInClass = requireInt_(entry.numberInClass, 'No. in Class', 1);
  const timesOpened = requireInt_(entry.timesOpened, 'Times Opened', 0);
  const timesPresent = requireInt_(entry.timesPresent, 'Times Present', 0);
  if (!name || !session || !pupilNo || !nextTermBegins) {
    throw new Error('Name, session, pupil number, and next term begins are required.');
  }
  if (timesPresent > timesOpened) {
    throw new Error('Times Present cannot be more than Times Opened.');
  }

  const subjectsForGroup = subjectsFor_(classGroup);
  const classes = classGroup === 'Grades'
    ? ['GRADE 1', 'GRADE 2', 'GRADE 3', 'GRADE 4', 'GRADE 5']
    : ['PREP 1', 'PREP 2', 'PREP 3'];
  if (classes.indexOf(className) === -1) {
    throw new Error('Choose a class in the selected group.');
  }

  const incoming = {};
  (entry.scores || []).forEach(function (row) {
    incoming[clean_(row.subject)] = row;
  });

  const subjects = subjectsForGroup.map(function (subject) {
    const row = incoming[subject];
    if (!row) throw new Error('Missing scores for ' + subject + '.');
    const assignment = requireScore_(row.assignment, subject + ' assignment', 10);
    const test1 = requireScore_(row.test1, subject + ' Test I', 15);
    const test2 = requireScore_(row.test2, subject + ' Test II', 15);
    const exams = requireScore_(row.exams, subject + ' exams', 60);
    const caTotal = round1_(assignment + test1 + test2);
    const total = round1_(caTotal + exams);
    const graded = gradeFor_(total);
    return {
      subject: subject,
      assignment: assignment,
      test1: test1,
      test2: test2,
      caTotal: caTotal,
      exams: exams,
      total: total,
      grade: graded.grade,
      remark: graded.remark,
      classAverage: 0,
      position: ''
    };
  });

  const grandTotal = round1_(subjects.reduce(function (sum, subject) {
    return sum + subject.total;
  }, 0));
  const performancePercentage = round2_(grandTotal / subjects.length);
  const performance = gradeFor_(performancePercentage);
  applyClassStats_(subjects, className, session, null);

  return {
    recordId: assignId ? Utilities.getUuid() : '',
    name: name,
    classGroup: classGroup,
    className: className,
    session: session,
    pupilNo: pupilNo,
    numberInClass: numberInClass,
    nextTermBegins: nextTermBegins,
    timesOpened: timesOpened,
    timesPresent: timesPresent,
    timesAbsent: timesOpened - timesPresent,
    grandTotal: grandTotal,
    performancePercentage: performancePercentage,
    performanceGrade: performance.grade,
    performanceRemark: performance.remark,
    subjects: subjects
  };
}

function applyClassStats_(subjects, className, session, ignoreRecordId) {
  const existing = loadClassTotals_(className, session, ignoreRecordId);
  subjects.forEach(function (subject) {
    const totals = (existing[subject.subject] || []).concat([subject.total]);
    const average = totals.reduce(function (sum, value) { return sum + value; }, 0) / totals.length;
    const rank = totals.filter(function (value) { return value > subject.total; }).length + 1;
    subject.classAverage = round1_(average);
    subject.position = ordinal_(rank);
  });
}

function refreshClassStats_(className, session) {
  const sheet = getOrCreateSheet_(RESULTS_SHEET, RESULT_HEADERS);
  const values = sheet.getDataRange().getValues();
  const groups = {};
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][2]) !== className || String(values[i][3]) !== session) continue;
    const subject = String(values[i][4]);
    if (!groups[subject]) groups[subject] = [];
    groups[subject].push({ row: i + 1, total: Number(values[i][10]) });
  }
  Object.keys(groups).forEach(function (subject) {
    const rows = groups[subject];
    const average = round1_(rows.reduce(function (sum, item) { return sum + item.total; }, 0) / rows.length);
    rows.forEach(function (item) {
      const rank = rows.filter(function (other) { return other.total > item.total; }).length + 1;
      sheet.getRange(item.row, 12, 1, 2).setValues([[average, ordinal_(rank)]]);
    });
  });
}

function loadClassTotals_(className, session, ignoreRecordId) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(RESULTS_SHEET);
  const grouped = {};
  if (!sheet || sheet.getLastRow() < 2) return grouped;
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (ignoreRecordId && String(values[i][0]) === ignoreRecordId) continue;
    if (String(values[i][2]) !== className || String(values[i][3]) !== session) continue;
    const subject = String(values[i][4]);
    if (!grouped[subject]) grouped[subject] = [];
    grouped[subject].push(Number(values[i][10]));
  }
  return grouped;
}

function buildReport_(recordId) {
  const pupil = findPupil_(recordId);
  const subjects = findResults_(recordId);
  const templateId = PropertiesService.getDocumentProperties().getProperty(TEMPLATE_PROP);
  if (!templateId) {
    throw new Error('Link a Google Doc template first (Student entry → Link report template).');
  }
  const template = DocumentApp.openById(templateId);
  const copy = DriveApp.getFileById(template.getId()).makeCopy(pupil.name + ' report');
  const doc = DocumentApp.openById(copy.getId());
  const body = doc.getBody();

  replace_(body, '{{Name of Pupil}}', pupil.name);
  replace_(body, '{{Class}}', pupil.className);
  replace_(body, '{{Session}}', pupil.session);
  replace_(body, "{{Pupil's No.}}", pupil.pupilNo);
  replace_(body, '{{No. in Class}}', String(pupil.numberInClass));
  replace_(body, '{{Next Term Begins}}', pupil.nextTermBegins);
  replace_(body, '{{Times Opened}}', String(pupil.timesOpened));
  replace_(body, '{{Times Present}}', String(pupil.timesPresent));
  replace_(body, '{{Times Absent}}', String(pupil.timesAbsent));
  replace_(body, '{{Grand Total}}', String(pupil.grandTotal));
  replace_(body, '{{Performance Percentage}}', pupil.performancePercentage.toFixed(2));
  replace_(body, '{{Performance Grade}}', pupil.performanceGrade);

  subjects.forEach(function (subject) {
    replace_(body, '{{' + subject.subject + ' Assignment}}', String(subject.assignment));
    replace_(body, '{{' + subject.subject + ' Test I}}', String(subject.test1));
    replace_(body, '{{' + subject.subject + ' Test II}}', String(subject.test2));
    replace_(body, '{{' + subject.subject + ' CA Total}}', String(subject.caTotal));
    replace_(body, '{{' + subject.subject + ' Exams}}', String(subject.exams));
    replace_(body, '{{' + subject.subject + ' Total}}', String(subject.total));
    replace_(body, '{{' + subject.subject + ' Class Average}}', String(subject.classAverage));
    replace_(body, '{{' + subject.subject + ' Position}}', subject.position);
    replace_(body, '{{' + subject.subject + ' Grade}}', subject.grade);
    replace_(body, '{{' + subject.subject + ' Remark}}', subject.remark);
  });
  doc.saveAndClose();

  const folder = getOrCreateReportsFolder_();
  const url = 'https://docs.google.com/document/d/' + copy.getId() + '/export?format=docx';
  const response = UrlFetchApp.fetch(url, {
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    muteHttpExceptions: true
  });
  if (response.getResponseCode() !== 200) {
    copy.setTrashed(true);
    throw new Error('Could not export the report as DOCX. Approve Drive access and try again.');
  }
  const file = folder.createFile(response.getBlob().setName(pupil.name + ' - ' + pupil.className + '.docx'));
  copy.setTrashed(true);
  return file;
}

function findPupil_(recordId) {
  const sheet = getOrCreateSheet_(PUPILS_SHEET, PUPIL_HEADERS);
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]) !== recordId) continue;
    return {
      name: String(values[i][1]),
      className: String(values[i][3]),
      session: String(values[i][4]),
      pupilNo: String(values[i][5]),
      numberInClass: values[i][6],
      nextTermBegins: String(values[i][7]),
      timesOpened: values[i][8],
      timesPresent: values[i][9],
      timesAbsent: values[i][10],
      grandTotal: values[i][11],
      performancePercentage: Number(values[i][12]),
      performanceGrade: String(values[i][13])
    };
  }
  throw new Error('No pupil found for that record.');
}

function findResults_(recordId) {
  const sheet = getOrCreateSheet_(RESULTS_SHEET, RESULT_HEADERS);
  const values = sheet.getDataRange().getValues();
  const subjects = [];
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]) !== recordId) continue;
    subjects.push({
      subject: String(values[i][4]),
      assignment: values[i][5],
      test1: values[i][6],
      test2: values[i][7],
      caTotal: values[i][8],
      exams: values[i][9],
      total: values[i][10],
      classAverage: values[i][11],
      position: String(values[i][12]),
      grade: String(values[i][13]),
      remark: String(values[i][14])
    });
  }
  return subjects;
}

function publicReport_(prepared) {
  return {
    name: prepared.name,
    className: prepared.className,
    session: prepared.session,
    timesOpened: prepared.timesOpened,
    timesPresent: prepared.timesPresent,
    timesAbsent: prepared.timesAbsent,
    grandTotal: prepared.grandTotal,
    performancePercentage: prepared.performancePercentage.toFixed(2),
    performanceGrade: prepared.performanceGrade,
    performanceRemark: prepared.performanceRemark,
    subjects: prepared.subjects
  };
}

function subjectsFor_(classGroup) {
  if (classGroup === 'Grades') return GRADE_SUBJECTS;
  if (classGroup === 'Preparatory') return PREP_SUBJECTS;
  throw new Error('Choose Grades or Preparatory.');
}

function gradeFor_(score) {
  if (score >= 80) return { grade: 'A', remark: 'EXCELLENT' };
  if (score >= 70) return { grade: 'B', remark: 'VERY GOOD' };
  if (score >= 60) return { grade: 'C', remark: 'GOOD' };
  if (score >= 50) return { grade: 'D', remark: 'AVERAGE' };
  return { grade: 'E', remark: 'WEAK' };
}

function ordinal_(n) {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return n + 'th';
  switch (n % 10) {
    case 1: return n + 'st';
    case 2: return n + 'nd';
    case 3: return n + 'rd';
    default: return n + 'th';
  }
}

function requireScore_(value, label, max) {
  if (value === '' || value === null || value === undefined) {
    throw new Error(label + ' is required.');
  }
  const number = Number(value);
  if (isNaN(number) || number < 0 || number > max) {
    throw new Error(label + ' must be from 0 to ' + max + '.');
  }
  return round1_(number);
}

function requireInt_(value, label, min) {
  if (value === '' || value === null || value === undefined) {
    throw new Error(label + ' is required.');
  }
  const number = Number(value);
  if (!isFinite(number) || Math.floor(number) !== number || number < min) {
    throw new Error(label + ' must be a whole number of at least ' + min + '.');
  }
  return number;
}

function round1_(value) {
  return Math.round(value * 10) / 10;
}

function round2_(value) {
  return Math.round(value * 100) / 100;
}

function getOrCreateReportsFolder_() {
  const ssFile = DriveApp.getFileById(SpreadsheetApp.getActiveSpreadsheet().getId());
  const parents = ssFile.getParents();
  const parent = parents.hasNext() ? parents.next() : DriveApp.getRootFolder();
  const folders = parent.getFoldersByName(REPORTS_FOLDER);
  if (folders.hasNext()) return folders.next();
  return parent.createFolder(REPORTS_FOLDER);
}

function getOrCreateSheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, headers.length);
  }
  return sheet;
}

function replace_(body, placeholder, value) {
  body.replaceText(placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), value == null ? '' : String(value));
}

function extractDocId_(input) {
  const text = String(input || '').trim();
  const match = text.match(/\/document\/d\/([a-zA-Z0-9-_]+)/);
  if (match) return match[1];
  if (/^[a-zA-Z0-9-_]{20,}$/.test(text)) return text;
  throw new Error('Paste a Google Doc link.');
}

function clean_(value) {
  return String(value || '').trim();
}

function throwUi_(message) {
  SpreadsheetApp.getUi().alert(message);
}
