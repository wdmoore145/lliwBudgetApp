import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMonths, getMonth, addItem, getSpendingBySubcategory, currentMonthKey } from '../utils/storage';
import AddItemModal from '../components/AddItemModal';

export default function ViewingPage() {
  const navigate = useNavigate();
  const [month, setMonth] = useState(null);
  const [spending, setSpending] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [selectedMonthKey, setSelectedMonthKey] = useState(currentMonthKey());
  const [allMonths, setAllMonths] = useState([]);

  function reload(key) {
    const m = getMonth(key);
    setMonth(m);
    setSpending(m ? getSpendingBySubcategory(key) : {});
  }

  useEffect(() => {
    const months = getMonths();
    setAllMonths(months);
    if (months.length === 0) {
      navigate('/plan');
      return;
    }
    const key = currentMonthKey();
    const exists = months.find(m => m.key === key);
    const activeKey = exists ? key : months[months.length - 1].key;
    setSelectedMonthKey(activeKey);
    reload(activeKey);
  }, []);

  function handleMonthChange(key) {
    setSelectedMonthKey(key);
    reload(key);
  }

  function handleAddItem(item) {
    addItem(selectedMonthKey, item);
    reload(selectedMonthKey);
  }

  if (!month) return <div className="loading">Loading...</div>;

  const totalSpent = Object.values(spending).reduce((sum, v) => sum + v, 0);
  const totalAllocated = month.categories
    .flatMap(c => c.subcategories)
    .reduce((sum, s) => sum + (parseFloat(s.allocated) || 0), 0);
  const totalPct = totalAllocated > 0 ? Math.min((totalSpent / totalAllocated) * 100, 100) : 0;
  const totalOver = totalAllocated > 0 && totalSpent > totalAllocated;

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
          <button className="btn-secondary" onClick={() => navigate('/plan')}>Edit Plan</button>
          <button className="btn-fab" onClick={() => setShowModal(true)} title="Add item">+</button>
        </div>
      </header>

      <div className="total-summary">
        <div className="total-summary-top">
          <span className="total-label">Total Spent</span>
          <span className="total-amounts">
            <span className={totalOver ? 'amount-over' : ''}>${totalSpent.toFixed(2)}</span>
            <span className="amount-slash"> / </span>
            <span className="amount-allowed">${totalAllocated.toFixed(2)}</span>
          </span>
        </div>
        <div className="progress-track">
          <div
            className={`progress-fill ${totalOver ? 'progress-over' : ''}`}
            style={{ width: `${totalPct}%` }}
          />
        </div>
      </div>

      <div className="categories-view">
        {month.categories.map(cat => {
          const catSpent = cat.subcategories.reduce((sum, s) => sum + (spending[s.id] || 0), 0);
          const catAllocated = cat.subcategories.reduce((sum, s) => sum + (parseFloat(s.allocated) || 0), 0);
          return (
            <div key={cat.id} className="category-section">
              <div className="category-section-header">
                <h2>{cat.name}</h2>
                <span className="cat-total">${catSpent.toFixed(2)} / ${catAllocated.toFixed(2)}</span>
              </div>
              <div className="subcategory-cards">
                {cat.subcategories.map(sub => {
                  const spent = spending[sub.id] || 0;
                  const allocated = parseFloat(sub.allocated) || 0;
                  const pct = allocated > 0 ? Math.min((spent / allocated) * 100, 100) : 0;
                  const over = allocated > 0 && spent > allocated;
                  return (
                    <div key={sub.id} className={`sub-card ${over ? 'over-budget' : ''}`}>
                      <div className="sub-card-top">
                        <span className="sub-card-name">{sub.name}</span>
                        <span className="sub-card-amounts">
                          <span className={over ? 'amount-over' : ''}>${spent.toFixed(2)}</span>
                          <span className="amount-slash"> / </span>
                          <span className="amount-allowed">${allocated.toFixed(2)}</span>
                        </span>
                      </div>
                      <div className="progress-track">
                        <div
                          className={`progress-fill ${over ? 'progress-over' : ''}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <AddItemModal
          month={month}
          onAdd={handleAddItem}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
