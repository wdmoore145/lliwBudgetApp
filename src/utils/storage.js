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

// Oldest first, whatever order the months were planned in.
export function getMonths() {
  return load().months.sort((a, b) => a.key.localeCompare(b.key));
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

// Every named subcategory in the newest month, as { category, subcategory } names.
export function getSubcategoryNames() {
  const newest = getMonths().reduce((a, b) => (a && a.key > b.key ? a : b), null);
  return (newest?.categories || []).flatMap(c =>
    c.subcategories.filter(s => s.name.trim()).map(s => ({ category: c.name, subcategory: s.name }))
  );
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

// Envelopes sit beside the months rather than inside one, because they build up over time.
// envelope: { id, name, target (null when there is none), contributions: [{ id, monthKey, amount, date }] }
export function getEnvelopes() {
  return load().envelopes || [];
}

// Adds an envelope, or updates the name and target of the one with the same id.
export function saveEnvelope({ id, name, target }) {
  const data = load();
  if (!data.envelopes) data.envelopes = [];
  const existing = data.envelopes.find(e => e.id === id);
  if (existing) Object.assign(existing, { name, target });
  else data.envelopes.push({ id: Date.now().toString(), name, target, contributions: [] });
  save(data);
}

export function deleteEnvelope(envelopeId) {
  const data = load();
  data.envelopes = (data.envelopes || []).filter(e => e.id !== envelopeId);
  save(data);
}

export function addContribution(envelopeId, contribution) {
  const data = load();
  const envelope = (data.envelopes || []).find(e => e.id === envelopeId);
  if (!envelope) return;
  envelope.contributions.push({ ...contribution, id: Date.now().toString() });
  save(data);
}

export function deleteContribution(envelopeId, contributionId) {
  const data = load();
  const envelope = (data.envelopes || []).find(e => e.id === envelopeId);
  if (!envelope) return;
  envelope.contributions = envelope.contributions.filter(c => c.id !== contributionId);
  save(data);
}

// Total put into an envelope, for one month or (with no monthKey) for all time.
export function getEnvelopeTotal(envelope, monthKey = null) {
  return envelope.contributions
    .filter(c => !monthKey || c.monthKey === monthKey)
    .reduce((sum, c) => sum + parseFloat(c.amount), 0);
}

// Bills repeat every month, so they also sit beside the months.
// bill: { id, name, day (1 to 31), amount (null when it isn't known), budget }
// budget: { category, subcategory } names to enter the bill under, or null for a reminder only. See bills.js.
export function getBills() {
  return (load().bills || []).sort((a, b) => a.day - b.day);
}

// Adds a bill, or updates the one with the same id.
export function saveBill({ id, name, day, amount, budget }) {
  const data = load();
  if (!data.bills) data.bills = [];
  const existing = data.bills.find(b => b.id === id);
  if (existing) Object.assign(existing, { name, day, amount, budget });
  else data.bills.push({ id: Date.now().toString(), name, day, amount, budget });
  save(data);
}

export function deleteBill(billId) {
  const data = load();
  data.bills = (data.bills || []).filter(b => b.id !== billId);
  save(data);
}
