// helpers for attendance/marks/grade
export function calcAttendancePercent(att) {
 if (!att || !att.totalDays) return 0;
 return Math.round((Number(att.daysPresent || 0) / Number(att.totalDays)) * 100);
}

export function calcAvgMarks(marks = {}) {
 const vals = Object.values(marks).map(v => Number(v || 0));
 if (!vals.length) return 0;
 const sum = vals.reduce((a, b) => a + b, 0);
 return Math.round(sum / vals.length);
}

// Grade mapping -> A / B / C / F (as requested)
export function calcGrade(avg) {
 if (avg >= 85) return "A";
 if (avg >= 70) return "B";
 if (avg >= 50) return "C";
 return "F";
}