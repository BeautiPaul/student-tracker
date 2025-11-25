import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { addStudent } from "../redux/studentSlice";

export default function AddStudentForm() {
 const dispatch = useDispatch();
 const navigate = useNavigate();

 const [name, setName] = useState("");
 const [roll, setRoll] = useState("");
 const [attendanceDays, setAttendanceDays] = useState(0);
 const [attendanceTotal, setAttendanceTotal] = useState(0);
 const [marks, setMarks] = useState({ Math: 0, Science: 0, English: 0 });
 const [remarks, setRemarks] = useState("");

 const changeMark = (k, v) => setMarks(m => ({ ...m, [k]: Number(v) }));

 const validate = () => {
  if (!name.trim() || !roll.trim()) return "Name and Roll are required";
  if (attendanceDays < 0 || attendanceTotal < 0 || attendanceDays > attendanceTotal) return "Invalid attendance values";
  const ok = Object.values(marks).every(m => m >= 0 && m <= 100);
  if (!ok) return "Marks must be between 0 and 100";
  return null;
 };

 const onSubmit = e => {
  e.preventDefault();
  const err = validate();
  if (err) return alert(err);

  dispatch(addStudent({
   name,
   roll,
   attendanceDays,
   attendanceTotal,
   marks,
   remarks
  }));

  alert("Student added successfully!");
  navigate("/");
 };
return (
  <div className="card">
   <h2>Add Student</h2>
   <form onSubmit={onSubmit}>
    <div>
     <label>Name</label>
     <input className="input" value={name} onChange={e => setName(e.target.value)} required />
    </div>

    <div>
     <label>Roll</label>
     <input className="input" value={roll} onChange={e => setRoll(e.target.value)} required />
    </div>

    <div style={{ display: "flex", gap: 8 }}>
     <div style={{ flex: 1 }}>
      <label>Days Present</label>
      <input className="input" type="number" min="0" value={attendanceDays} onChange={e => setAttendanceDays(Number(e.target.value))} />
     </div>
     <div style={{ flex: 1 }}>
      <label>Total Days</label>
      <input className="input" type="number" min="0" value={attendanceTotal} onChange={e => setAttendanceTotal(Number(e.target.value))} />
     </div>
    </div>

    <h4>Marks</h4>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
     {["Math", "Science", "English"].map(sub => (
      <div key={sub}>
       <label>{sub}</label>
       <input className="input" type="number" min="0" max="100" value={marks[sub]} onChange={e => changeMark(sub, e.target.value)} />
      </div>
     ))}
    </div>

    <div>
     <label>Remarks</label>
     <input className="input" value={remarks} onChange={e => setRemarks(e.target.value)} />
    </div>

    <div style={{ marginTop: 10 }}>
     <button className="btn" type="submit">Add Student</button>
    </div>
   </form>
  </div>
 );
}