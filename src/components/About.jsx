import React from "react";

export default function About() {
 return (
  <div className="card">
   <h2>About This App</h2>
   <p>This is a frontend-only Student Attendance & Performance Tracker built with React, Redux Toolkit, React Router, and Chart.js.</p>
   <ul>
    <li>Routes: /, /student/:id, /add, /charts, /about</li>
    <li>Theme toggle via Context API (light/dark stored in localStorage)</li>
    <li>Data: stored in Redux; initial mock data in src/data/students.json</li>
   </ul>
  </div>
 );
}