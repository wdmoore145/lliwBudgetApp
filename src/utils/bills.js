import { dueDate } from './dates';

const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

// Subcategories get new ids each month, so a bill finds its place in the budget by name.
function findSubcategory(month, { category, subcategory }) {
  const matches = month.categories.flatMap(c =>
    c.subcategories.filter(s => sameName(s.name, subcategory)).map(s => ({ ...s, categoryName: c.name }))
  );
  return matches.find(s => sameName(s.categoryName, category)) || matches[0] || null;
}

// Budget bills that haven't been entered in this month yet.
// "add" is whether saving will enter the bill. ticks ({ billId: true or false }) holds what was picked on
// the page. Otherwise it is off when the bill was skipped before, or when its subcategory already has
// spending typed in by hand, which may be the same bill.
export function getPendingBills(month, bills, ticks = {}) {
  return bills
    .filter(bill => bill.budget && month.billChoices?.[bill.id] !== true)
    .map(bill => {
      const subcategory = findSubcategory(month, bill.budget);
      const hasSpending = (month.items || []).some(i => i.subcategoryId === subcategory?.id && !i.billId);
      const skipped = month.billChoices?.[bill.id] === false;
      const add = Boolean(subcategory) && (ticks[bill.id] ?? (!hasSpending && !skipped));
      return { bill, subcategory, hasSpending, add };
    });
}

// Sets the planned amount of each subcategory getting a bill to the total of its bills,
// so anything spent on top of them shows as over budget.
export function planForBills(month, pendingBills, { onlyBlank = false } = {}) {
  function plannedAmount(sub) {
    const adding = pendingBills.filter(p => p.add && p.subcategory.id === sub.id).map(p => p.bill.amount);
    if (adding.length === 0 || (onlyBlank && sub.allocated !== '')) return sub.allocated;
    const entered = (month.items || []).filter(i => i.billId && i.subcategoryId === sub.id).map(i => i.amount);
    return [...adding, ...entered].reduce((sum, amount) => sum + parseFloat(amount), 0).toFixed(2);
  }
  return {
    ...month,
    categories: month.categories.map(c => ({
      ...c,
      subcategories: c.subcategories.map(s => ({ ...s, allocated: plannedAmount(s) })),
    })),
  };
}

// Returns the month with the chosen bills entered as purchases on their due days.
// Each choice is remembered in month.billChoices, so saving the plan again can't enter a bill twice.
export function enterBills(month, pendingBills) {
  const items = [...(month.items || [])];
  const billChoices = { ...month.billChoices };
  for (const { bill, subcategory, add } of pendingBills) {
    if (!subcategory) continue;
    billChoices[bill.id] = add;
    if (!add) continue;
    items.push({
      id: `bill-${bill.id}-${month.key}`,
      billId: bill.id,
      name: bill.name,
      vendor: '',
      amount: bill.amount,
      subcategoryId: subcategory.id,
      date: dueDate(bill.day, month.key),
    });
  }
  // The page fills in planned amounts as bills are ticked. This catches a subcategory added after that.
  return { ...planForBills(month, pendingBills, { onlyBlank: true }), items, billChoices };
}
