import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getMonths, getMonth, addItem, deleteItem,
  addIncome, deleteIncome, getIncomeItems, getTotalIncome,
  getSpendingBySubcategory, getItemsForSubcategory,
  getEnvelopes, addContribution, getEnvelopeTotal
} from '../utils/storage';
import { currentMonthKey, formatDate, formatMonth, shiftMonth, todayString } from '../utils/dates';
import AddItemModal from '../components/AddItemModal';
import AddIncomeModal from '../components/AddIncomeModal';
import AddMoneyModal from '../components/AddMoneyModal';
import CategoryRing from '../components/CategoryRing';
import EnvelopeRing from '../components/EnvelopeRing';

export default function ViewingPage() {
  const navigate = useNavigate();
  const [month, setMonth] = useState(null);
  const [spending, setSpending] = useState({});
  const [totalIncome, setTotalIncome] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [selectedMonthKey, setSelectedMonthKey] = useState(currentMonthKey());
  const [allMonths, setAllMonths] = useState([]);
  const [drilldown, setDrilldown] = useState(null);       // { sub, items }
  const [selectedItem, setSelectedItem] = useState(null); // expense item
  const [incomePanel, setIncomePanel] = useState(false);  // show income list
  const [selectedIncome, setSelectedIncome] = useState(null); // income entry detail
  const [envelopes, setEnvelopes] = useState(getEnvelopes);
  const [openEnvelope, setOpenEnvelope] = useState(null);   // envelope being added to

  function reload(key) {
    const m = getMonth(key);
    setMonth(m);
    setSpending(m ? getSpendingBySubcategory(key) : {});
    setTotalIncome(getTotalIncome(key));
  }

  useEffect(() => {
    const months = getMonths();
    setAllMonths(months);
    if (months.length === 0) {
      navigate('/plan');
      return;
    }
    // Open on the current month, or the latest one before it. A month planned early waits its turn.
    const activeKey = (months.filter(m => m.key <= currentMonthKey()).pop() || months[0]).key;
    setSelectedMonthKey(activeKey);
    reload(activeKey);
  }, []);

  function handleMonthChange(key) {
    setSelectedMonthKey(key);
    reload(key);
    setDrilldown(null);
    setSelectedItem(null);
    setIncomePanel(false);
    setSelectedIncome(null);
  }

  function handleAddItem(item) {
    addItem(selectedMonthKey, item);
    reload(selectedMonthKey);
    if (drilldown && item.subcategoryId === drilldown.sub.id) {
      setDrilldown(d => ({ ...d, items: getItemsForSubcategory(selectedMonthKey, d.sub.id) }));
    }
  }

  function handleDeleteItem(itemId) {
    deleteItem(selectedMonthKey, itemId);
    reload(selectedMonthKey);
    setSelectedItem(null);
    if (drilldown) {
      setDrilldown(d => ({ ...d, items: getItemsForSubcategory(selectedMonthKey, d.sub.id) }));
    }
  }

  function handleAddIncome(entry) {
    addIncome(selectedMonthKey, entry);
    reload(selectedMonthKey);
  }

  function handleDeleteIncome(incomeId) {
    deleteIncome(selectedMonthKey, incomeId);
    reload(selectedMonthKey);
    setSelectedIncome(null);
  }

  function handleAddMoney(amount) {
    addContribution(openEnvelope.id, { monthKey: selectedMonthKey, amount, date: todayString() });
    setEnvelopes(getEnvelopes());
  }

  function openDrilldown(sub) {
    setDrilldown({ sub, items: getItemsForSubcategory(selectedMonthKey, sub.id) });
    setSelectedItem(null);
  }

  if (!month) return <div className="loading">Loading...</div>;

  const totalSpent = Object.values(spending).reduce((sum, v) => sum + v, 0);
  const totalAllocated = month.categories
    .flatMap(c => c.subcategories)
    .reduce((sum, s) => sum + (parseFloat(s.allocated) || 0), 0);
  const totalOver = totalAllocated > 0 && totalSpent > totalAllocated;

  // Summary bar segments (bar width = income)
  const hasIncome = totalIncome > 0;
  const overIncome = hasIncome && totalSpent > totalIncome;
  const overAllocated = totalSpent > totalAllocated;
  // widths as % of income (capped at 100 total)
  const spentPct   = hasIncome ? Math.min((totalSpent / totalIncome) * 100, 100) : 0;
  const allocPct   = hasIncome ? (totalAllocated / totalIncome) * 100 : 0;
  // green segment: spent up to allocated
  const greenPct   = hasIncome ? Math.min(totalSpent, totalAllocated) / totalIncome * 100 : 0;
  // red segment: spent beyond allocated (but only up to income)
  const redPct     = (overAllocated && hasIncome)
    ? (Math.min(totalSpent, totalIncome) - totalAllocated) / totalIncome * 100
    : 0;
  // remaining allocated (unspent, within income)
  const remainPct  = (!overAllocated && hasIncome)
    ? Math.max(0, (totalAllocated - totalSpent) / totalIncome * 100)
    : 0;

  const allSubs = month.categories.flatMap(c =>
    c.subcategories.map(s => ({ ...s, categoryName: c.name }))
  );

  const nextMonthKey = shiftMonth(currentMonthKey(), 1);
  const nextMonthPlanned = allMonths.some(m => m.key === nextMonthKey);
  const viewingFutureMonth = selectedMonthKey > currentMonthKey();

  const incomeItems = getIncomeItems(selectedMonthKey);
  const totalToEnvelopes = envelopes.reduce((sum, e) => sum + getEnvelopeTotal(e, selectedMonthKey), 0);

  return (
    <div className="page viewing-page">
      <header className="page-header">
        <div className="header-left">
          <h1>Budget</h1>
          <select
            className="month-select"
            value={selectedMonthKey}
            onChange={e => handleMonthChange(e.target.value)}
          >
            {allMonths.map(m => (
              <option key={m.key} value={m.key}>{m.label}</option>
            ))}
          </select>
        </div>
        <div className="header-right">
          <button className="btn-secondary" onClick={() => navigate(viewingFutureMonth ? `/plan/${selectedMonthKey}` : '/plan')}>Edit Plan</button>
          <button className="btn-fab" onClick={() => setShowModal(true)} title="Add item">+</button>
        </div>
      </header>

      {viewingFutureMonth ? (
        <p className="next-month-note">
          {month.label} hasn't started yet. Anything you add here counts toward {month.label}.
        </p>
      ) : (
        <button className="btn-secondary btn-next-month" onClick={() => navigate(`/plan/${nextMonthKey}`)}>
          {nextMonthPlanned ? 'Edit' : 'Plan'} {formatMonth(nextMonthKey)}{nextMonthPlanned ? ' Plan' : ''}
        </button>
      )}

      {/* Total summary */}
      <div className="total-summary">
        <div className="total-summary-top">
          <span className="total-label">Total Spent</span>
          <span className="total-amounts">
            <span className={totalOver ? 'amount-over' : ''}>${totalSpent.toFixed(2)}</span>
            <span className="amount-slash"> / </span>
            <span className="amount-allowed">${totalAllocated.toFixed(2)}</span>
            <span className="amount-slash"> / </span>
            <span className="amount-income">${totalIncome.toFixed(2)}</span>
          </span>
        </div>
        <div className="summary-legend">
          <span className="legend-item"><span className="legend-dot legend-dot-spent" />Spent</span>
          <span className="legend-item"><span className="legend-dot legend-dot-allocated" />Remaining allocated</span>
          <span className="legend-item"><span className="legend-dot legend-dot-income" />Income</span>
        </div>
        <div className="progress-track total-summary-track">
          {overIncome ? (
            <div className="seg-fill seg-danger" style={{ width: '100%' }} />
          ) : (
            <>
              <div className="seg-fill seg-spent"  style={{ width: `${greenPct}%` }} />
              <div className="seg-fill seg-danger" style={{ width: `${redPct}%` }} />
              <div className="seg-fill seg-alloc"  style={{ width: `${remainPct}%` }} />
            </>
          )}
        </div>
      </div>

      <div className="categories-view">

        {/* Income section */}
        <div className="category-section">
          <div className="category-section-header">
            <h2>Income</h2>
            <div className="income-header-right">
              <span className="cat-total income-total">${totalIncome.toFixed(2)}</span>
              <button className="btn-income-add" onClick={() => setShowIncomeModal(true)} title="Add income">+</button>
            </div>
          </div>
          <div
            className="income-summary-card"
            onClick={() => { setIncomePanel(true); setSelectedIncome(null); }}
          >
            <span className="income-summary-label">
              {incomeItems.length === 0
                ? 'No income entries yet — click to add'
                : `${incomeItems.length} entr${incomeItems.length !== 1 ? 'ies' : 'y'} this month`}
            </span>
            <span className="income-summary-arrow">›</span>
          </div>
        </div>

        {/* Envelopes */}
        <div className="category-section">
          <div className="category-section-header">
            <h2>Envelopes</h2>
            <span className="cat-total">${totalToEnvelopes.toFixed(2)} this month</span>
          </div>
          {envelopes.length === 0 ? (
            <button className="btn-add-category envelopes-empty" onClick={() => navigate('/envelopes')}>+ Create an envelope</button>
          ) : (
            <div className="ring-grid">
              {envelopes.map(envelope => (
                <EnvelopeRing key={envelope.id} envelope={envelope} monthKey={selectedMonthKey} onClick={() => setOpenEnvelope(envelope)} />
              ))}
            </div>
          )}
        </div>

        {/* Expense categories */}
        {month.categories.map(cat => {
          const catSpent = cat.subcategories.reduce((sum, s) => sum + (spending[s.id] || 0), 0);
          const catAllocated = cat.subcategories.reduce((sum, s) => sum + (parseFloat(s.allocated) || 0), 0);
          return (
            <div key={cat.id} className="category-section">
              <div className="category-section-header">
                <h2>{cat.name}</h2>
                <span className="cat-total">${catSpent.toFixed(2)} / ${catAllocated.toFixed(2)}</span>
              </div>
              <div className="ring-grid">
                {cat.subcategories.map(sub => (
                  <CategoryRing
                    key={sub.id}
                    name={sub.name}
                    spent={spending[sub.id] || 0}
                    allocated={parseFloat(sub.allocated) || 0}
                    onClick={() => openDrilldown(sub)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Income panel */}
      {incomePanel && !selectedIncome && (
        <div className="drilldown-overlay" onClick={() => setIncomePanel(false)}>
          <div className="drilldown-panel" onClick={e => e.stopPropagation()}>
            <div className="drilldown-header">
              <div>
                <h2>Income</h2>
                <span className="drilldown-subtitle">{incomeItems.length} entr{incomeItems.length !== 1 ? 'ies' : 'y'}</span>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button className="btn-secondary" style={{ fontSize: 13, padding: '5px 12px' }} onClick={() => setShowIncomeModal(true)}>+ Add</button>
                <button className="btn-close" onClick={() => setIncomePanel(false)}>✕</button>
              </div>
            </div>
            {incomeItems.length === 0 ? (
              <p className="drilldown-empty">No income entries yet.</p>
            ) : (
              <ul className="drilldown-list">
                {incomeItems.map(entry => (
                  <li
                    key={entry.id}
                    className="drilldown-item drilldown-item-clickable"
                    onClick={() => setSelectedIncome(entry)}
                  >
                    <div className="drilldown-item-info">
                      <span className="drilldown-item-name">{entry.source}</span>
                      <span className="drilldown-item-date">{formatDate(entry.date)}</span>
                    </div>
                    <span className="drilldown-item-amount income-amount">${parseFloat(entry.amount).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Income entry detail */}
      {selectedIncome && (
        <div className="drilldown-overlay" onClick={() => setSelectedIncome(null)}>
          <div className="drilldown-panel" onClick={e => e.stopPropagation()}>
            <div className="drilldown-header">
              <div>
                <button className="btn-back" onClick={() => setSelectedIncome(null)}>← Back</button>
                <h2 style={{ marginTop: 8 }}>{selectedIncome.source}</h2>
              </div>
              <button className="btn-close" onClick={() => { setSelectedIncome(null); setIncomePanel(false); }}>✕</button>
            </div>
            <div className="item-detail-grid">
              <div className="item-detail-row">
                <span className="item-detail-label">Amount</span>
                <span className="item-detail-value item-detail-amount income-amount">${parseFloat(selectedIncome.amount).toFixed(2)}</span>
              </div>
              <div className="item-detail-row">
                <span className="item-detail-label">Date</span>
                <span className="item-detail-value">{formatDate(selectedIncome.date)}</span>
              </div>
              <div className="item-detail-row">
                <span className="item-detail-label">Source</span>
                <span className="item-detail-value">{selectedIncome.source}</span>
              </div>
            </div>
            <button className="btn-danger-full" onClick={() => handleDeleteIncome(selectedIncome.id)}>
              Delete Entry
            </button>
          </div>
        </div>
      )}

      {/* Expense drilldown */}
      {drilldown && !selectedItem && (
        <div className="drilldown-overlay" onClick={() => setDrilldown(null)}>
          <div className="drilldown-panel" onClick={e => e.stopPropagation()}>
            <div className="drilldown-header">
              <div>
                <h2>{drilldown.sub.name}</h2>
                <span className="drilldown-subtitle">
                  {drilldown.items.length} item{drilldown.items.length !== 1 ? 's' : ''}
                </span>
              </div>
              <button className="btn-close" onClick={() => setDrilldown(null)}>✕</button>
            </div>
            {drilldown.items.length === 0 ? (
              <p className="drilldown-empty">No items added yet.</p>
            ) : (
              <ul className="drilldown-list">
                {drilldown.items.map(item => (
                  <li
                    key={item.id}
                    className="drilldown-item drilldown-item-clickable"
                    onClick={() => setSelectedItem(item)}
                  >
                    <div className="drilldown-item-info">
                      <span className="drilldown-item-name">{item.name}</span>
                      <span className="drilldown-item-date">{formatDate(item.date)}</span>
                    </div>
                    <span className="drilldown-item-amount">${parseFloat(item.amount).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Expense item detail */}
      {selectedItem && (
        <div className="drilldown-overlay" onClick={() => setSelectedItem(null)}>
          <div className="drilldown-panel" onClick={e => e.stopPropagation()}>
            <div className="drilldown-header">
              <div>
                <button className="btn-back" onClick={() => setSelectedItem(null)}>← Back</button>
                <h2 style={{ marginTop: 8 }}>{selectedItem.name}</h2>
              </div>
              <button className="btn-close" onClick={() => { setSelectedItem(null); setDrilldown(null); }}>✕</button>
            </div>
            <div className="item-detail-grid">
              <div className="item-detail-row">
                <span className="item-detail-label">Amount</span>
                <span className="item-detail-value item-detail-amount">${parseFloat(selectedItem.amount).toFixed(2)}</span>
              </div>
              <div className="item-detail-row">
                <span className="item-detail-label">Date</span>
                <span className="item-detail-value">{formatDate(selectedItem.date)}</span>
              </div>
              <div className="item-detail-row">
                <span className="item-detail-label">Vendor</span>
                <span className="item-detail-value">{selectedItem.vendor || '—'}</span>
              </div>
              <div className="item-detail-row">
                <span className="item-detail-label">Subcategory</span>
                <span className="item-detail-value">
                  {allSubs.find(s => s.id === selectedItem.subcategoryId)?.name || '—'}
                </span>
              </div>
              <div className="item-detail-row">
                <span className="item-detail-label">Category</span>
                <span className="item-detail-value">
                  {allSubs.find(s => s.id === selectedItem.subcategoryId)?.categoryName || '—'}
                </span>
              </div>
            </div>
            <button className="btn-danger-full" onClick={() => handleDeleteItem(selectedItem.id)}>
              Delete Item
            </button>
          </div>
        </div>
      )}

      {showModal && (
        <AddItemModal
          month={month}
          onAdd={handleAddItem}
          onClose={() => setShowModal(false)}
        />
      )}

      {openEnvelope && (
        <AddMoneyModal
          envelopeName={openEnvelope.name}
          monthLabel={month.label}
          onAdd={handleAddMoney}
          onClose={() => setOpenEnvelope(null)}
        />
      )}

      {showIncomeModal && (
        <AddIncomeModal
          onAdd={handleAddIncome}
          onClose={() => setShowIncomeModal(false)}
        />
      )}
    </div>
  );
}
