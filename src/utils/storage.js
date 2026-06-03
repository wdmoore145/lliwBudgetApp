const STORAGE_KEY = 'wills_budget';

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { months: [] };
  } catch {
    return { months: [] };
  }
}

function save(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getMonths() {
  return load().months;
}

export function getMonth(monthKey) {
  return load().months.find(m => m.key === monthKey) || null;
}

export function saveMonth(month) {
  const data = load();
  const idx = data.months.findIndex(m => m.key === month.key);
  if (idx >= 0) data.months[idx] = month;
  else data.months.push(month);
  save(data);
}

export function addItem(monthKey, item) {
  const data = load();
  const month = data.months.find(m => m.key === monthKey);
  if (!month) return;
  if (!month.items) month.items = [];
  month.items.push({ ...item, id: Date.now().toString() });
  save(data);
}

export function deleteItem(monthKey, itemId) {
  const data = load();
  const month = data.months.find(m => m.key === monthKey);
  if (!month) return;
  month.items = (month.items || []).filter(i => i.id !== itemId);
  save(data);
}

// Returns items for a specific subcategory
export function getItemsForSubcategory(monthKey, subcategoryId) {
  const month = getMonth(monthKey);
  if (!month) return [];
  return (month.items || []).filter(i => i.subcategoryId === subcategoryId);
}

// Returns { subcategoryId: totalSpent }
export function getSpendingBySubcategory(monthKey) {
  const month = getMonth(monthKey);
  if (!month) return {};
  return (month.items || []).reduce((acc, item) => {
    acc[item.subcategoryId] = (acc[item.subcategoryId] || 0) + parseFloat(item.amount);
    return acc;
  }, {});
}

export function addIncome(monthKey, entry) {
  const data = load();
  const month = data.months.find(m => m.key === monthKey);
  if (!month) return;
  if (!month.income) month.income = [];
  month.income.push({ ...entry, id: Date.now().toString() });
  save(data);
}

export function deleteIncome(monthKey, incomeId) {
  const data = load();
  const month = data.months.find(m => m.key === monthKey);
  if (!month) return;
  month.income = (month.income || []).filter(i => i.id !== incomeId);
  save(data);
}

export function getIncomeItems(monthKey) {
  const month = getMonth(monthKey);
  return (month?.income || []);
}

export function getTotalIncome(monthKey) {
  return getIncomeItems(monthKey).reduce((sum, e) => sum + parseFloat(e.amount), 0);
}

export function currentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}
