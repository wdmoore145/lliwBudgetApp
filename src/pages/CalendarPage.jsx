import { useState } from 'react';
import { getAllItems } from '../utils/storage';
import { currentMonthKey, formatDate, formatMonth, shiftMonth, toDateString, todayString } from '../utils/dates';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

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

  const [year, month] = monthKey.split('-').map(Number);
  const leadingBlanks = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => toDateString(year, month - 1, i + 1));

  const monthTotal = sumAmounts(items.filter(i => i.date?.startsWith(monthKey)));
  const undated = items.filter(i => !i.date);
  const dayItems = items.filter(i => i.date === selectedDay);

  function changeMonth(offset) {
    const key = shiftMonth(monthKey, offset);
    setMonthKey(key);
    setSelectedDay(key === currentMonthKey() ? todayString() : null);
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Calendar</h1>
        <div className="calendar-nav">
          <button className="btn-secondary" onClick={() => changeMonth(-1)} aria-label="Previous month">‹</button>
          <span className="calendar-month">{formatMonth(monthKey)}</span>
          <button className="btn-secondary" onClick={() => changeMonth(1)} aria-label="Next month">›</button>
        </div>
      </header>

      <div className="total-summary total-line">
        <span className="total-label">Spent this month</span>
        <strong>${monthTotal.toFixed(2)}</strong>
      </div>

      <div className="calendar-grid">
        {WEEKDAYS.map(day => <span key={day} className="calendar-weekday">{day}</span>)}
        {days.map((day, i) => {
          const spentItems = items.filter(item => item.date === day);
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
              {spentItems.length > 0 && <span className="calendar-amount">{shortAmount(sumAmounts(spentItems))}</span>}
            </button>
          );
        })}
      </div>

      {selectedDay && (
        <section>
          <div className="category-section-header">
            <h2>{formatDate(selectedDay)}</h2>
            <span className="cat-total">${sumAmounts(dayItems).toFixed(2)}</span>
          </div>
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

      {undated.length > 0 && (
        <p className="calendar-note">
          Not shown: {undated.length} older purchase{undated.length !== 1 ? 's' : ''} with no date (${sumAmounts(undated).toFixed(2)}).
        </p>
      )}
    </div>
  );
}
