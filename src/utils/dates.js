// Months are stored as "YYYY-MM" keys and days as "YYYY-MM-DD" strings, both in local time.

export function toDateString(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function todayString() {
  const now = new Date();
  return toDateString(now.getFullYear(), now.getMonth(), now.getDate());
}

export function currentMonthKey() {
  return todayString().slice(0, 7);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-');
  return `${m}/${d}/${y}`;
}

// "2026-12" -> "December 2026"
export function formatMonth(monthKey) {
  const [year, month] = monthKey.split('-');
  return new Date(year, month - 1).toLocaleString('default', { month: 'long', year: 'numeric' });
}

// shiftMonth("2026-12", 1) -> "2027-01"
export function shiftMonth(monthKey, offset) {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1 + offset, 1);
  return toDateString(date.getFullYear(), date.getMonth(), 1).slice(0, 7);
}

// ordinal(22) -> "22nd"
export function ordinal(day) {
  if (day >= 11 && day <= 13) return `${day}th`;
  return `${day}${{ 1: 'st', 2: 'nd', 3: 'rd' }[day % 10] || 'th'}`;
}

// The date a monthly bill falls on. Days past the end of a shorter month move to its last day.
export function dueDate(day, monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  return toDateString(year, month - 1, Math.min(day, daysInMonth));
}
