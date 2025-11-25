// src/components/PerformanceChart.jsx
import React from "react";
import { useSelector } from "react-redux";
import { Bar, Line } from "react-chartjs-2";
import {
 Chart as ChartJS,
 CategoryScale,
 LinearScale,
 PointElement,
 LineElement,
 BarElement,
 Title,
 Tooltip,
 Legend,
} from "chart.js";

ChartJS.register(
 CategoryScale,
 LinearScale,
 PointElement,
 LineElement,
 BarElement,
 Title,
 Tooltip,
 Legend
);

export default function PerformanceChart() {
 const students = useSelector((state) => state.students.list);

 if (!students || students.length === 0) {
  return <p style={{ textAlign: "center" }}>No data available for charts.</p>;
 }

 // Extract subjects safely
 const subjects = ["Math", "Science", "English"];

 // Average marks per subject
 const avgSubjectScores = subjects.map((sub) => {
  const total = students.reduce(
   (sum, s) => sum + (s.marks?.[sub] || 0),
   0
  );
  return total / students.length;
 });

 // Attendance trend (line chart)
 const attendanceTrend = students.map(
  (s) => s.attendance?.daysPresent || 0
 );

 const labels = students.map((s) => s.name);

 const barData = {
  labels: subjects,
  datasets: [
   {
    label: "Average Marks",
    data: avgSubjectScores,
    borderWidth: 2,
   },
  ],
 };

 const lineData = {
  labels,
  datasets: [
   {
    label: "Attendance (Days Present)",
    data: attendanceTrend,
    borderWidth: 2,
    tension: 0.3,
   },
  ],
 };

 return (
  <div style={{ padding: 20 }}>
   <h2 style={{ textAlign: "center", marginBottom: 20 }}>
    Performance Charts
   </h2>

   <div style={{ marginBottom: 40 }}>
    <h3>Average Subject Scores</h3>
    <Bar data={barData} />
   </div>

   <div>
    <h3>Attendance Trend</h3>
    <Line data={lineData} />
   </div>
  </div>
 );
}