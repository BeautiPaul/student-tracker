import React, { createContext, useEffect, useState } from "react";

export const ThemeContext = createContext();

export default function ThemeContextProvider({ children }) {
 const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");

 useEffect(() => {
  localStorage.setItem("theme", theme);
  document.documentElement.setAttribute("data-theme", theme);
 }, [theme]);

 const toggle = () => setTheme(t => (t === "light" ? "dark" : "light"));

 return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}