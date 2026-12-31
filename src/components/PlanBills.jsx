import { ordinal } from '../utils/dates';

function billNote({ bill, subcategory, hasSpending }) {
  if (!subcategory) return `Can't be added: this plan has no "${bill.budget.subcategory}" subcategory`;
  if (hasSpending) return `${subcategory.name} already has spending this month. Tick to add this too.`;
  return `${subcategory.name}, due on the ${ordinal(bill.day)}`;
}

// The bills that saving this plan will enter. Unticking one leaves it out of this month.
export default function PlanBills({ pendingBills, onToggle }) {
  if (pendingBills.length === 0) return null;
  return (
    <section className="category-block plan-bills">
      <h2>Bills to add</h2>
      <p className="form-hint">Each one counts as spent when you save, and sets the planned amount above to match.</p>
      {pendingBills.map(pending => (
        <label key={pending.bill.id} className="plan-bill">
          <input
            type="checkbox"
            checked={pending.add}
            disabled={!pending.subcategory}
            onChange={e => onToggle(pending.bill.id, e.target.checked)}
          />
          <span className="drilldown-item-info">
            <span className="drilldown-item-name">{pending.bill.name}</span>
            <span className="drilldown-item-date">{billNote(pending)}</span>
          </span>
          <span className="drilldown-item-amount">${pending.bill.amount}</span>
        </label>
      ))}
    </section>
  );
}
