import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import StudentDetails from "./components/StudentDetails";
import AddStudentForm from "./components/AddStudentForm";
import PerformanceChart from "./components/PerformanceChart";
import About from "./components/About";

export default function App() {
 return (
  <div className="app-root">
   <Navbar />
   <main className="container">
    <Routes>
     <Route path="/" element={<Dashboard />} />
     <Route path="/student/:id" element={<StudentDetails />} />
     <Route path="/add" element={<AddStudentForm />} />
     <Route path="/charts" element={<PerformanceChart />} />
     <Route path="/about" element={<About />} />
     <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
   </main>
  </div>
 );
}