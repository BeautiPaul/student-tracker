import React, { useContext } from "react";
import { NavLink } from "react-router-dom";
import { ThemeContext } from "./ThemeContextProvider";

export default function Navbar() {
 const { theme, toggle } = useContext(ThemeContext);

 return (
  <header className="nav">
   <div className="nav-left">
    <h1 className="brand">Student Attendance & Performance Tracker</h1>
   </div>
   <nav className="nav-right">
    <NavLink to="/" className="nav-link">Dashboard</NavLink>
    <NavLink to="/add" className="nav-link">Add Student</NavLink>
    <NavLink to="/charts" className="nav-link">Charts</NavLink>
    <NavLink to="/about" className="nav-link">About</NavLink>
    <button className="btn-toggle" onClick={toggle}>
     {theme === "light" ? "Dark" : "Light"} Mode
    </button>
   </nav>
  </header>
 );
}