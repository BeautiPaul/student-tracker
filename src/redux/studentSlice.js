import { createSlice } from "@reduxjs/toolkit";
import initialData from "../data/students.json"; // keep your mock data here
import { v4 as uuidv4 } from "uuid";

/**
 * Helper functions (self-contained)
 */
const calcAttendancePercent = (att) => {
 if (!att) return 0;
 const total = att.totalDays || (att.history ? att.history.length : 0) || 0;
 const present = att.daysPresent != null ? att.daysPresent : (att.history ? att.history.filter(h => h.present).length : 0);
 return total === 0 ? 0 : Math.round((present / total) * 100);
};

const calcAvgMarks = (marks = {}) => {
 const vals = Object.values(marks).map(v => Number(v || 0));
 if (!vals.length) return 0;
 const sum = vals.reduce((a, b) => a + b, 0);
 return Math.round(sum / vals.length);
};

const calcGrade = (avg) => {
 if (avg >= 85) return "A";
 if (avg >= 70) return "B";
 if (avg >= 50) return "C";
 return "F";
};

/**
 * Normalize initial data: ensure attendance.history, daysPresent, totalDays, attendancePercent, avgMarks, grade
 */
const normalizeStudent = (s) => {
 const attendance = s.attendance || {};
 const history = attendance.history && Array.isArray(attendance.history) ? attendance.history : [];

 // if daysPresent/totalDays missing, derive from history
 const daysPresent = attendance.daysPresent != null ? Number(attendance.daysPresent) : history.filter(h => h.present).length;
 const totalDays = attendance.totalDays != null ? Number(attendance.totalDays) : history.length;

 const att = {
  history,
  daysPresent,
  totalDays
 };

 const avgMarks = calcAvgMarks(s.marks || {});
 const grade = calcGrade(avgMarks);
return {
  id: s.id || uuidv4(),
  name: s.name || "",
  roll: s.roll || "",
  attendance: att,
  attendancePercent: calcAttendancePercent(att),
  marks: s.marks || { Math: 0, Science: 0, English: 0 },
  avgMarks,
  grade,
  remarks: s.remarks || ""
 };
};

const initialState = {
 list: (initialData || []).map(normalizeStudent)
};

const studentSlice = createSlice({
 name: "students",
 initialState,
 reducers: {
  loadStudents(state, action) {
   state.list = (action.payload || []).map(normalizeStudent);
  },
  addStudent(state, action) {
   const s = action.payload;
   const newStudent = normalizeStudent({
    id: uuidv4(),
    name: s.name,
    roll: s.roll,
    marks: s.marks || { Math: 0, Science: 0, English: 0 },
    attendance: {
     history: s.attendanceHistory || [],
     daysPresent: s.attendanceDays != null ? Number(s.attendanceDays) : (s.attendanceHistory ? s.attendanceHistory.filter(h => h.present).length : 0),
     totalDays: s.attendanceTotal != null ? Number(s.attendanceTotal) : (s.attendanceHistory ? s.attendanceHistory.length : 0)
    },
    remarks: s.remarks || ""
   });
   newStudent.attendancePercent = calcAttendancePercent(newStudent.attendance);
   newStudent.avgMarks = calcAvgMarks(newStudent.marks);
   newStudent.grade = calcGrade(newStudent.avgMarks);
   state.list.push(newStudent);
  },
  updateMarks(state, action) {
   const { id, marks, remarks } = action.payload;
   const idx = state.list.findIndex(s => s.id === id);
   if (idx !== -1) {
    state.list[idx].marks = marks;
    if (remarks !== undefined) state.list[idx].remarks = remarks;
    state.list[idx].avgMarks = calcAvgMarks(marks);
    state.list[idx].grade = calcGrade(state.list[idx].avgMarks);
   }
  },
  markAttendance(state, action) {
   const { id, present, date } = action.payload;
   const idx = state.list.findIndex(s => s.id === id);
   if (idx !== -1) {
    const stu = state.list[idx];
    // ensure attendance object exists
    if (!stu.attendance) stu.attendance = { history: [], daysPresent: 0, totalDays: 0 };

    // record date: use provided date or today's ISO date (yyyy-mm-dd)
    const entryDate = date || new Date().toISOString().slice(0, 10);
// push history entry
    if (!Array.isArray(stu.attendance.history)) stu.attendance.history = [];
    stu.attendance.history.push({ date: entryDate, present: !!present });

    // update counters
    stu.attendance.totalDays = (stu.attendance.totalDays || 0) + 1;
    if (present) stu.attendance.daysPresent = (stu.attendance.daysPresent || 0) + 1;

    // recalc percent
    stu.attendancePercent = calcAttendancePercent(stu.attendance);
   }
  },
  deleteStudent(state, action) {
   const id = action.payload;
   state.list = state.list.filter(s => s.id !== id);
  }
 }
});

export const { loadStudents, addStudent, updateMarks, markAttendance, deleteStudent } = studentSlice.actions;
export default studentSlice.reducer;