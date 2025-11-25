import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { updateMarks, markAttendance, deleteStudent } from "../redux/studentSlice";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
 BarChart,
 Bar,
 LineChart,
 Line,
 XAxis,
 YAxis,
 Tooltip,
 Legend,
 CartesianGrid
} from "recharts";

export default function StudentDetails() {
 const { id } = useParams();
 const navigate = useNavigate();
 const dispatch = useDispatch();

 const student = useSelector(s => s.students.list.find(x => x.id === id));

 if (!student) return <div className="card">Student not found</div>;

 const [localMarks, setLocalMarks] = useState({ ...student.marks });
 const [remarks, setRemarks] = useState(student.remarks || "");

 const changeMark = (sub, val) => setLocalMarks(m => ({ ...m, [sub]: Number(val) }));

 const onSave = () => {
  const valid = Object.values(localMarks).every(m => m !== "" && m >= 0 && m <= 100);
  if (!valid) return alert("Marks must be between 0 and 100");

  dispatch(updateMarks({ id: student.id, marks: localMarks, remarks }));
  alert("Marks updated successfully");
 };

 const markForToday = (present) => {
  // dispatch with present and date (ISO date string)
  const date = new Date().toISOString().slice(0, 10);
  dispatch(markAttendance({ id: student.id, present, date }));
  alert(`${present ? "Present" : "Absent"} marked for ${student.name}`);
 };
 const remove = () => {
  if (window.confirm("Delete this student?")) {
   dispatch(deleteStudent(student.id));
   navigate("/");
  }
 };

 // --------- PDF: Attendance Report (per-student) ----------
 const exportAttendancePDF = () => {
  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text("Attendance Report", 14, 18);

  doc.setFontSize(12);
  doc.text(`Name: ${student.name}`, 14, 30);
  doc.text(`Roll Number: ${student.roll}`, 14, 38);

  const totalDays = student.attendance.totalDays || (student.attendance.history ? student.attendance.history.length : 0);
  const present = student.attendance.daysPresent != null ? student.attendance.daysPresent : (student.attendance.history ? student.attendance.history.filter(h => h.present).length : 0);
  const absent = totalDays - present;
  const percent = student.attendancePercent || Math.round((present / (totalDays || 1)) * 100);

  doc.text(`Total Days: ${totalDays}`, 14, 48);
  doc.text(`Present: ${present}`, 14, 56);
  doc.text(`Absent: ${absent}`, 14, 64);
  doc.text(`Attendance Percentage: ${percent}%`, 14, 72);

  // table of history (safe fallback if no history)
  const history = Array.isArray(student.attendance.history) ? student.attendance.history : [];
  const rows = history.length
   ? history.map(h => [h.date, h.present ? "Present" : "Absent"])
   : [["(no history)", "—"]];

  autoTable(doc, {
   startY: 82,
   head: [["Date", "Status"]],
   body: rows
  });

  doc.save(`${student.name}_Attendance_Report.pdf`);
 };

 // --------- PDF: Full Student Report (marks + attendance) ----------
 const exportStudentReportPDF = () => {
  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text("Student Report Card", 14, 18);

  doc.setFontSize(12);
  doc.text(`Name: ${student.name}`, 14, 30);
  doc.text(`Roll: ${student.roll}`, 14, 38);
  doc.text(`Attendance: ${student.attendancePercent}%`, 14, 46);
  doc.text(`Average Marks: ${student.avgMarks}`, 14, 54);
  doc.text(`Grade: ${student.grade}`, 14, 62);
  doc.text(`Remarks: ${student.remarks || "None"}`, 14, 70);

  const markRows = Object.entries(student.marks).map(([sub, score]) => [sub, String(score)]);
  autoTable(doc, {
   startY: 80,
   head: [["Subject", "Marks"]],
   body: markRows
  });

  doc.save(`${student.name}_Report.pdf`);
 };
  return (
  <div>
   <h2>Student Details</h2>

   <div className="grid cols-2">
    <div className="card colorful">
     <h3>{student.name} — {student.roll}</h3>

     <p><strong>Attendance:</strong> {student.attendance.daysPresent} / {student.attendance.totalDays} ({student.attendancePercent}%)</p>
     <p><strong>Average Marks:</strong> {student.avgMarks}</p>
     <p>
      <strong>Grade:</strong>
      <span className={`badge ${
       student.grade === "A" ? "green" :
       student.grade === "B" ? "blue" :
       student.grade === "C" ? "orange" :
       "red"
      }`} style={{ marginLeft: 8 }}>
       {student.grade}
      </span>
     </p>
     <p><strong>Remarks:</strong> {student.remarks || "None"}</p>

     <div style={{ marginTop: 12 }}>
      <button className="btn" onClick={() => markForToday(true)}>Mark Present</button>
      <button className="btn ghost" style={{ marginLeft: 8 }} onClick={() => markForToday(false)}>Mark Absent</button>
      <button className="btn danger" style={{ marginLeft: 8 }} onClick={remove}>Delete</button>
      <button className="btn warning" style={{ marginLeft: 8 }} onClick={exportAttendancePDF}>
       Export Attendance PDF
      </button>

      <button className="btn" style={{ marginLeft: 8 }} onClick={exportStudentReportPDF}>
       Export Report PDF
      </button>
     </div>
    </div>

    <div className="card">
     <h4>Update Marks</h4>

     {Object.keys(student.marks).map(sub => (
      <div key={sub} style={{ marginBottom: 8 }}>
       <label>{sub}</label>
       <input className="input" type="number" min="0" max="100" value={localMarks[sub]} onChange={e => changeMark(sub, e.target.value)} />
      </div>
     ))}

     <div>
      <label>Remarks</label>
      <input className="input" value={remarks} onChange={e => setRemarks(e.target.value)} />
     </div>

     <div style={{ marginTop: 10 }}>
      <button className="btn" onClick={onSave}>Update Marks</button>
     </div>
    </div>
   </div>

   {/* Attendance history table (visual) */}
   <div className="card" style={{ marginTop: 14 }}>
    <h4>Attendance History</h4>
    <table className="table">
     <thead>
      <tr><th>Date</th><th>Status</th></tr>
     </thead>
     <tbody>
      {(Array.isArray(student.attendance.history) && student.attendance.history.length > 0) ? (
       student.attendance.history.map((h, i) => (
        <tr key={i}>
         <td>{h.date}</td>
         <td>{h.present ? "Present" : "Absent"}</td>
        </tr>
       ))
      ) : (
       <tr><td colSpan={2}>(no attendance history)</td></tr>
      )}
     </tbody>
    </table>
   </div>
   {/* ------------------ Performance Charts ------------------ */}
<div className="card" style={{ marginTop: 20 }}>
 <h3>Performance Charts</h3>

 {/* Bar Chart – Subject Scores */}
 <div style={{ width: "600px", height: 300 }}>
  <BarChart
   width={600}
   height={300}
   data={Object.entries(student.marks).map(([sub, val]) => ({
    subject: sub,
    marks: val
   }))}
  >
   <CartesianGrid strokeDasharray="3 3" />
   <XAxis dataKey="subject" />
   <YAxis />
   <Tooltip />
   <Legend />
   <Bar
 dataKey="marks"
 fill="aquablue"
 fillOpacity={1}
 radius={[6, 6, 0, 0]}
 animationBegin={0}
 animationDuration={1200}
 animationEasing="ease-out"
/>
  </BarChart>
 </div>

 {/* Line Chart – Attendance Trend */}
 <div style={{ width: "100%", height: 300, marginTop: 20 }}>
  <LineChart
   width={600}
   height={300}
   data={
    Array.isArray(student.attendance.history)
     ? student.attendance.history.map(h => ({
       date: h.date,
       present: h.present ? 100 : 0
      }))
     : []
   }
  >
   <CartesianGrid strokeDasharray="3 3" />
   <XAxis dataKey="date" />
   <YAxis domain={[0, 100]} />
   <Tooltip />
   <Legend />
   <Line
 type="monotone"
 dataKey="present"
 stroke="#6bbcffff"
 strokeWidth={3}
 dot={{ r: 5 }}
 animationBegin={0}
 animationDuration={1500}
 animationEasing="ease"
 isAnimationActive={true}
/>

  </LineChart>
 </div>
</div>
  </div>
 );
}