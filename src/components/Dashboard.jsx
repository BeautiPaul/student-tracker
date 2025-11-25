import React from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function Dashboard() {
 const students = useSelector((state) => state.students.list || []);

 // ------- BASIC STATS -------
 const total = students.length;

 const avgAttendance = total
  ? Math.round(students.reduce((a, b) => a + (b.attendancePercent || 0), 0) / total)
  : 0;

 const classPerformanceIndex = total
  ? Math.round(students.reduce((a, b) => a + (b.avgMarks || 0), 0) / total)
  : 0;

 const badgeClass = (grade) => {
  if (grade === "A") return "badge green";
  if (grade === "B") return "badge blue";
  if (grade === "C") return "badge orange";
  return "badge red";
 };

 // ------- RANKING STUDENTS -------
 const rankedStudents = [...students].sort((a, b) => b.avgMarks - a.avgMarks);

 // ------- PERFORMANCE INSIGHTS -------
 const topPerformer = rankedStudents[0];

 const lowAttendanceStudents = students.filter((s) => s.attendancePercent < 75);

 // Detect weak subjects across class
 const subjectTotals = {};
 const subjectCounts = {};

 students.forEach((s) => {
  if (s.marks) {
   Object.entries(s.marks).forEach(([sub, mark]) => {
    subjectTotals[sub] = (subjectTotals[sub] || 0) + mark;
    subjectCounts[sub] = (subjectCounts[sub] || 0) + 1;
   });
  }
 });

 const weakSubject =
  Object.keys(subjectTotals).length > 0
   ? Object.entries(subjectTotals)
     .map(([sub, total]) => ({
      subject: sub,
      avg: Math.round(total / subjectCounts[sub]),
     }))
     .sort((a, b) => a.avg - b.avg)[0]
   : null;

 // ------- EXPORT CLASS ATTENDANCE PDF -------
 const exportClassAttendancePDF = () => {
  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text("Class Attendance Report", 14, 18);

  const rows = students.map((s) => {
   const totalDays =
    s.attendance?.totalDays ||
    (s.attendance?.history ? s.attendance.history.length : 0);

   const present =
    s.attendance?.daysPresent ||
    (s.attendance?.history
     ? s.attendance.history.filter((h) => h.present).length
     : 0);

   const absent = totalDays - present;

return [s.name, s.roll, totalDays, present, absent, `${s.attendancePercent}%`];
  });

  autoTable(doc, {
   startY: 28,
   head: [["Name", "Roll", "Total Days", "Present", "Absent", "Attendance %"]],
   body: rows,
   styles: { halign: "left" },
  });

  doc.save("Class_Attendance_Report.pdf");
 };

 return (
  <div className="dashboard-page">
   {/* Page Header */}
   <div className="page-head">
    <div className="page-title">
     <div className="page-sub">Overview of attendance and performance</div>
    </div>

    <button className="btn" onClick={exportClassAttendancePDF}>
     Export Class Attendance PDF
    </button>
   </div>

   {/* Summary Cards */}
   <div className="grid cols-3 summary">
    <div className="card stat">
     <div className="label">Total Students</div>
     <div className="value">{total}</div>
    </div>

    <div className="card stat">
     <div className="label">Average Attendance</div>
     <div className="value">{avgAttendance}%</div>
    </div>

    <div className="card stat">
     <div className="label">Class Performance Index</div>
     <div className="value">{classPerformanceIndex}</div>
    </div>
   </div>

   {/* ---- PERFORMANCE INSIGHTS ---- */}
   <div className="card insights">
    <h3>📊 Automated Performance Insights</h3>

    <ul className="insight-list">
     {topPerformer && (
      <li>
       🏆 <b>Top Performer:</b> {topPerformer.name} ({topPerformer.avgMarks}% average)
      </li>
     )}

     {weakSubject && (
      <li>
       ⚠️ <b>Weakest Subject:</b> {weakSubject.subject} (Class Avg: {weakSubject.avg}%)
      </li>
     )}

     {lowAttendanceStudents.length > 0 && (
      <li>
       🚨 <b>Low Attendance Students:</b>{" "}
       {lowAttendanceStudents.map((s) => s.name).join(", ")}
      </li>
     )}

     <li>
      📈 <b>Overall Class Performance:</b>{" "}
      {classPerformanceIndex >= 80
       ? "Excellent"
       : classPerformanceIndex >= 60
       ? "Good"
       : "Needs Improvement"}
     </li>
    <li>
      🧮 <b>Average Attendance Trend:</b>{" "}
      {avgAttendance >= 85
       ? "Great"
       : avgAttendance >= 70
       ? "Moderate"
       : "Poor – Attendance needs improvement"}
     </li>
    </ul>
   </div>

   {/* Students Table */}
   <div className="card">
    <h3>Students</h3>

    <table className="table">
     <thead>
      <tr>
       <th>Rank</th>
       <th>Name</th>
       <th>Roll</th>
       <th>Attendance</th>
       <th>Grade</th>
       <th>Actions</th>
      </tr>
     </thead>

     <tbody>
      {rankedStudents.map((s, index) => (
       <tr key={s.id}>
        <td>#{index + 1}</td>
        <td>{s.name}</td>
        <td>{s.roll}</td>
        <td>{s.attendancePercent}%</td>
        <td>
         <span className={badgeClass(s.grade)}>{s.grade}</span>
        </td>
        <td>
         <Link to={`/student/${s.id}`} className="link-btn">
          View
         </Link>
        </td>
       </tr>
      ))}
     </tbody>
    </table>
   </div>
  </div>
 );
}