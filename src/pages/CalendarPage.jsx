import { useState } from 'react';
import { getAllItems, getBills, saveBill, deleteBill, getSubcategoryNames } from '../utils/storage';
import { currentMonthKey, dueDate, formatDate, formatMonth, ordinal, shiftMonth, toDateString, todayString } from '../utils/dates';
import { getIcon } from '../utils/icons';
import BillModal from '../components/BillModal';
import BillRow from '../components/BillRow';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MAX_BILL_ICONS = 2; // what fits in a day square on a phone

function sumAmounts(items) {
  return items.reduce((sum, item) => sum + parseFloat(item.amount), 0);
}

// Whole dollars, so it fits in a day square. The list below shows exact amounts.
function shortAmount(amount) {
  return amount < 1 ? '<$1' : `$${Math.round(amount)}`;
}

// Purchases are placed by their own date, whichever month's budget they were added to.
export default function CalendarPage() {
  const [items] = useState(getAllItems);
  const [monthKey, setMonthKey] = useState(currentMonthKey);
  const [selectedDay, setSelectedDay] = useState(todayString);
  const [bills, setBills] = useState(getBills);
  const [editingBill, setEditingBill] = useState(null); // bill being edited, or 'new'

  const [year, month] = monthKey.split('-').map(Number);
  const leadingBlanks = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => toDateString(year, month - 1, i + 1));

  const monthTotal = sumAmounts(items.filter(i => i.date?.startsWith(monthKey)));
  const undated = items.filter(i => !i.date);
  const dayItems = items.filter(i => i.date === selectedDay);
  const dayBills = selectedDay ? billsDueOn(selectedDay) : [];

  function billsDueOn(day) {
    return bills.filter(b => dueDate(b.day, monthKey) === day);
  }

  function billNote(bill) {
    return dayItems.some(i => i.billId === bill.id) ? 'Bill due · in the budget' : 'Bill due';
  }

  function handleSaveBill(bill) {
    saveBill(bill);
    setBills(getBills());
  }

  function handleDeleteBill(bill) {
    if (!window.confirm(`Delete ${bill.name}? It will come off the calendar in every month. Spending already in a budget stays.`)) return;
    deleteBill(bill.id);
    setEditingBill(null);
    setBills(getBills());
  }

  function changeMonth(offset) {
    const key = shiftMonth(monthKey, offset);
    setMonthKey(key);
    setSelectedDay(key === currentMonthKey() ? todayString() : null);
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Calendar</h1>
        <button className="btn-fab" onClick={() => setEditingBill('new')} title="Add bill">+</button>
      </header>

      <div className="total-summary total-line">
        <span className="total-label">Spent this month</span>
        <strong>${monthTotal.toFixed(2)}</strong>
      </div>

      <div className="calendar-nav">
        <button className="btn-secondary" onClick={() => changeMonth(-1)} aria-label="Previous month">‹</button>
        <span className="calendar-month">{formatMonth(monthKey)}</span>
        <button className="btn-secondary" onClick={() => changeMonth(1)} aria-label="Next month">›</button>
      </div>

      <div className="calendar-grid">
        {WEEKDAYS.map(day => <span key={day} className="calendar-weekday">{day}</span>)}
        {days.map((day, i) => {
          const spentItems = items.filter(item => item.date === day);
          const dueBills = billsDueOn(day);
          const classes = ['calendar-day'];
          if (day === todayString()) classes.push('calendar-today');
          if (day === selectedDay) classes.push('calendar-selected');
          return (
            <button
              key={day}
              type="button"
              className={classes.join(' ')}
              style={i === 0 ? { gridColumnStart: leadingBlanks + 1 } : undefined}
              onClick={() => setSelectedDay(day)}
              aria-pressed={day === selectedDay}
            >
              <span>{i + 1}</span>
              {dueBills.length > 0 && (
                <span className="calendar-bills" role="img" aria-label={`Due: ${dueBills.map(b => b.name).join(', ')}`}>
                  {dueBills.slice(0, MAX_BILL_ICONS).map(b => <span key={b.id}>{getIcon(b.name)}</span>)}
                  {dueBills.length > MAX_BILL_ICONS && (
                    <span className="calendar-bills-more">+{dueBills.length - MAX_BILL_ICONS}</span>
                  )}
                </span>
              )}
              {spentItems.length > 0 && <span className="calendar-amount">{shortAmount(sumAmounts(spentItems))}</span>}
            </button>
          );
        })}
      </div>

      {selectedDay && (
        <section>
          <div className="category-section-header">
            <h2>{formatDate(selectedDay)}</h2>
            <span className="cat-total">${sumAmounts(dayItems).toFixed(2)} spent</span>
          </div>
          {dayBills.length > 0 && (
            <ul className="drilldown-list day-bills">
              {dayBills.map(bill => <BillRow key={bill.id} bill={bill} note={billNote(bill)} onOpen={setEditingBill} />)}
            </ul>
          )}
          {dayItems.length === 0 ? (
            <p className="drilldown-empty">Nothing spent on this day.</p>
          ) : (
            <ul className="drilldown-list">
              {dayItems.map(item => (
                <li key={item.id} className="drilldown-item">
                  <div className="drilldown-item-info">
                    <span className="drilldown-item-name">{item.name}</span>
                    <span className="drilldown-item-date">
                      {[item.subcategoryName, item.vendor].filter(Boolean).join(' · ')}
                    </span>
                  </div>
                  <span className="drilldown-item-amount">${parseFloat(item.amount).toFixed(2)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="bills-section">
        <div className="category-section-header">
          <h2>Monthly bills</h2>
        </div>
        {bills.length === 0 ? (
          <p className="drilldown-empty">No bills yet. Tap + to add one, such as rent.</p>
        ) : (
          <ul className="drilldown-list">
            {bills.map(bill => (
              <BillRow key={bill.id} bill={bill} note={`Due on the ${ordinal(bill.day)}`} onOpen={setEditingBill} />
            ))}
          </ul>
        )}
      </section>

      {undated.length > 0 && (
        <p className="calendar-note">
          Not shown: {undated.length} older purchase{undated.length !== 1 ? 's' : ''} with no date (${sumAmounts(undated).toFixed(2)}).
        </p>
      )}

      {editingBill && (
        <BillModal
          bill={editingBill === 'new' ? null : editingBill}
          defaultDay={selectedDay ? Number(selectedDay.slice(8)) : 1}
          budgetPlaces={getSubcategoryNames()}
          onSave={handleSaveBill}
          onDelete={handleDeleteBill}
          onClose={() => setEditingBill(null)}
        />
      )}
    </div>
  );
}
