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

// Every purchase from every month, with the name of the subcategory it was filed under.
export function getAllItems() {
  return getMonths().flatMap(month => {
    const subs = month.categories.flatMap(c => c.subcategories);
    return (month.items || []).map(item => ({
      ...item,
      subcategoryName: subs.find(s => s.id === item.subcategoryId)?.name || '',
    }));
  });
}

// Goals sit beside the months rather than inside one, because they build up over time.
// goal: { id, name, target (null when there is none), contributions: [{ id, monthKey, amount, date }] }
export function getGoals() {
  return load().goals || [];
}

// Adds a goal, or updates the name and target of the one with the same id.
export function saveGoal({ id, name, target }) {
  const data = load();
  if (!data.goals) data.goals = [];
  const existing = data.goals.find(g => g.id === id);
  if (existing) Object.assign(existing, { name, target });
  else data.goals.push({ id: Date.now().toString(), name, target, contributions: [] });
  save(data);
}

export function deleteGoal(goalId) {
  const data = load();
  data.goals = (data.goals || []).filter(g => g.id !== goalId);
  save(data);
}

export function addContribution(goalId, contribution) {
  const data = load();
  const goal = (data.goals || []).find(g => g.id === goalId);
  if (!goal) return;
  goal.contributions.push({ ...contribution, id: Date.now().toString() });
  save(data);
}

export function deleteContribution(goalId, contributionId) {
  const data = load();
  const goal = (data.goals || []).find(g => g.id === goalId);
  if (!goal) return;
  goal.contributions = goal.contributions.filter(c => c.id !== contributionId);
  save(data);
}

// Total put into a goal, for one month or (with no monthKey) for all time.
export function getGoalTotal(goal, monthKey = null) {
  return goal.contributions
    .filter(c => !monthKey || c.monthKey === monthKey)
    .reduce((sum, c) => sum + parseFloat(c.amount), 0);
}
