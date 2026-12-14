import type { GradeBand } from "@/lib/gradeScale";
import "./ReportSheet.css";

type Score = {
  name: string;
  assignment: number;
  test_i: number;
  test_ii: number;
  ca_total: number;
  exams: number;
  total: number;
  class_average: number;
  position: string;
  grade: string;
  remark: string;
};

export type ReportSheetData = {
  school_name: string;
  footer_year: string;
  term_name: string;
  full_name: string;
  class_name: string;
  pupil_no: string;
  session_label: string;
  number_in_class: number;
  performance_percentage: number;
  performance_grade: string;
  next_term_begins: string;
  times_opened: number;
  times_present: number;
  times_absent: number;
  grand_total: number;
  created_at: string;
  scores: Score[];
  gradeBands: GradeBand[];
  teacher_comment?: string;
  principal_comment?: string;
};

function formatReportDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.toUpperCase();
  const day = d.getDate();
  const mod = day % 100;
  const suffix = mod >= 11 && mod <= 13 ? "TH" : day % 10 === 1 ? "ST" : day % 10 === 2 ? "ND" : day % 10 === 3 ? "RD" : "TH";
  const month = d.toLocaleDateString("en-GB", { month: "long" }).toUpperCase();
  return `${day}${suffix} ${month}, ${d.getFullYear()}`;
}

function Kv({ rows }: { rows: [string, string][] }) {
  return (
    <div className="sheet-kv">
      {rows.map(([label, value]) => (
        <div className="sheet-kv-row" key={label}>
          <span className="k">{label}</span>
          <span className="v">{value}</span>
        </div>
      ))}
    </div>
  );
}

const PSYCHO = ["Verbal Skills", "Participation in Games", "Physical & Mental Agility", "Artistic Creativity"];
const BEHAVIOUR = ["Punctuality", "Honesty", "Homework", "Neatness", "Relationship with peers", "Attitude to work", "Obedience"];
export default function ReportSheet({ data }: { data: ReportSheetData }) {
  const keyRows = [...data.gradeBands].sort((a, b) => b.min - a.min);
  return (
    <div className="sheet-wrap">
      <div className="sheet">
        <div className="sheet-brand">
          <img className="sheet-logo" src="/report/coat.png" alt="Coat of arms" />
          <div className="sheet-brand-mid">
            <div className="sheet-name">{data.school_name.toUpperCase()}</div>
            <div className="sheet-term">{data.term_name.toUpperCase()} TERM REPORT SHEET</div>
          </div>
          <img className="sheet-logo" src="/branding/stem.webp" alt="STEM Academy Jos" />
        </div>

        <div className="sheet-meta">
          <Kv
            rows={
              [
                ["Name of Pupil:", data.full_name.toUpperCase()],
                ["Class:", data.class_name],
                ["No. in class:", String(data.number_in_class)],
                data.pupil_no ? ["Pupil's No:", data.pupil_no] : null
              ].filter(Boolean) as [string, string][]
            }
          />
          <Kv
            rows={[
              ["Date:", formatReportDate(data.created_at)],
              ["Performance Percentage:", Number(data.performance_percentage).toFixed(2)],
              ["Performance Grade:", data.performance_grade],
              ["Session:", data.session_label],
              ["Next Term Begins:", data.next_term_begins]
            ]}
          />
        </div>

        <table className="sheet-att">
          <thead>
            <tr>
              <th colSpan={2}>ATTENDANCE RECORD</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Times Opened:</td>
              <td>{data.times_opened}</td>
            </tr>
            <tr>
              <td>Times Present:</td>
              <td>{data.times_present}</td>
            </tr>
            <tr>
              <td>Times Absent:</td>
              <td>{data.times_absent}</td>
            </tr>
          </tbody>
        </table>

        <table className="sheet-table">
          <colgroup>
            <col className="c-sub" />
            <col className="c-a" />
            <col className="c-n" />
            <col className="c-n" />
            <col className="c-n" />
            <col className="c-n" />
            <col className="c-n" />
            <col className="c-n" />
            <col className="c-n" />
            <col className="c-n" />
            <col className="c-r" />
          </colgroup>
          <thead>
            <tr>
              <th>SUBJECTS</th>
              <th>
                ASSIGNMENT
                <br />
                10
              </th>
              <th>
                TEST I
                <br />
                15
              </th>
              <th>
                TEST II
                <br />
                15
              </th>
              <th>
                CA
                <br />
                TOTAL
              </th>
              <th>
                EXAMS
                <br />
                60
              </th>
              <th>
                TOTAL
                <br />
                100
              </th>
              <th>
                CLASS
                <br />
                AVERAGE
              </th>
              <th>POSITION</th>
              <th>GRADE</th>
              <th>REMARK</th>
            </tr>
          </thead>
          <tbody>
            {data.scores.map((s) => (
              <tr key={s.name}>
                <td className="left subject-name">{s.name.toUpperCase()}</td>
                <td>{s.assignment}</td>
                <td>{s.test_i}</td>
                <td>{s.test_ii}</td>
                <td className="strong">{s.ca_total}</td>
                <td>{s.exams}</td>
                <td className="strong">{s.total}</td>
                <td>{s.class_average}</td>
                <td>{s.position}</td>
                <td>{s.grade}</td>
                <td className="left">{s.remark}</td>
              </tr>
            ))}
            <tr className="grand-row">
              <td colSpan={4} className="blank" />
              <td colSpan={2} className="grand-label">
                GRAND TOTAL
              </td>
              <td className="grand-value">{data.grand_total}</td>
              <td colSpan={4} className="blank" />
            </tr>
          </tbody>
        </table>

        <div className="sheet-bottom">
          <div className="sheet-bottom-left">
            <table className="grid">
              <colgroup>
                <col className="c-skill" />
                <col className="c-grade" />
                <col className="c-grade" />
                <col className="c-grade" />
                <col className="c-grade" />
                <col className="c-grade" />
              </colgroup>
              <thead>
                <tr>
                  <th colSpan={6}>PSYCHOMOTOR SKILLS</th>
                </tr>
                <tr className="grade-head">
                  <th></th>
                  <th>A</th>
                  <th>B</th>
                  <th>C</th>
                  <th>D</th>
                  <th>E</th>
                </tr>
              </thead>
              <tbody>
                {PSYCHO.map((row) => (
                  <tr key={row}>
                    <td className="left">{row}</td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <table className="grid">
              <colgroup>
                <col className="c-skill" />
                <col className="c-grade" />
                <col className="c-grade" />
                <col className="c-grade" />
                <col className="c-grade" />
                <col className="c-grade" />
              </colgroup>
              <thead>
                <tr>
                  <th colSpan={6}>ASSESSMENT OF BEHAVIOUR</th>
                </tr>
                <tr className="grade-head">
                  <th></th>
                  <th>A</th>
                  <th>B</th>
                  <th>C</th>
                  <th>D</th>
                  <th>E</th>
                </tr>
              </thead>
              <tbody>
                {BEHAVIOUR.map((row) => (
                  <tr key={row}>
                    <td className="left">{row}</td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="key">
            <div className="key-title">KEY TO GRADE</div>
            {keyRows.map((band) => (
              <div key={band.grade} className="key-row">
                <span>
                  {band.grade} &nbsp;=&nbsp; {band.remark}
                </span>
                <span>
                  ({band.min} - {band.max})
                </span>
              </div>
            ))}
          </div>
        </div>

        <table className="comments">
          <tbody>
            <tr>
              <td className="c-label">Class Teacher&apos;s Comment:</td>
              <td className="c-body">{data.teacher_comment ?? ""}</td>
              <td className="c-sign-label">Signature:</td>
              <td className="c-sign"></td>
            </tr>
            <tr>
              <td className="c-label">Principal&apos;s Comment:</td>
              <td className="c-body">{data.principal_comment ?? ""}</td>
              <td className="c-sign-label">Signature:</td>
              <td className="c-sign"></td>
            </tr>
          </tbody>
        </table>

        <div className="sheet-foot">STEM ACADEMY © {data.footer_year}</div>
      </div>
    </div>
  );
}
