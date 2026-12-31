import { getIcon } from '../utils/icons';

// One bill in a list. Tapping it opens the bill for editing.
export default function BillRow({ bill, note, onOpen }) {
  return (
    <li>
      <button type="button" className="drilldown-item drilldown-item-clickable bill-row" onClick={() => onOpen(bill)}>
        <span className="bill-row-icon" aria-hidden="true">{getIcon(bill.name)}</span>
        <span className="drilldown-item-info">
          <span className="drilldown-item-name">{bill.name}</span>
          <span className="drilldown-item-date">{note}</span>
        </span>
        {bill.amount && <span className="drilldown-item-amount">${bill.amount}</span>}
      </button>
    </li>
  );
}
