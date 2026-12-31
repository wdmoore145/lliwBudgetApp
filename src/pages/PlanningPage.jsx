import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getBills, getMonths, saveMonth } from '../utils/storage';
import { enterBills, getPendingBills, planForBills } from '../utils/bills';
import PlanBills from '../components/PlanBills';
import { currentMonthKey, formatMonth, shiftMonth } from '../utils/dates';

function generateId() {
  return Math.random().toString(36).slice(2, 9);
}

function blankMonth(key, prefill = null) {
  return {
    key,
    label: formatMonth(key),
    categories: prefill
      ? prefill.categories.map(cat => ({
          ...cat,
          id: generateId(),
          subcategories: cat.subcategories.map(sub => ({
            ...sub,
            id: generateId(),
          })),
        }))
      : [],
    items: [],
  };
}

// Plans the current month, or next month when its key is in the address (/plan/2027-01).
export default function PlanningPage() {
  const navigate = useNavigate();
  const { monthKey } = useParams();
  const [month, setMonth] = useState(null);
  const [saving, setSaving] = useState(false);
  const [bills] = useState(getBills);
  const [billTicks, setBillTicks] = useState({}); // { billId: true or false } for bills ticked or unticked here

  useEffect(() => {
    const current = currentMonthKey();
    const key = monthKey === shiftMonth(current, 1) ? monthKey : current;
    const months = getMonths();
    const existing = months.find(m => m.key === key);
    if (existing) {
      openPlan(existing);
    } else {
      // Start from the plan before this one, or the earliest plan if there is nothing before it
      const previous = months.filter(m => m.key < key).pop() || months[0] || null;
      openPlan(blankMonth(key, previous));
    }
  }, []);

  // Fills in the planned amounts for bills that saving will enter. They can still be changed on the page.
  function openPlan(plan) {
    setMonth(planForBills(plan, getPendingBills(plan, bills)));
  }

  function toggleBill(billId, ticked) {
    const ticks = { ...billTicks, [billId]: ticked };
    setBillTicks(ticks);
    setMonth(planForBills(month, getPendingBills(month, bills, ticks)));
  }

  function addCategory() {
    setMonth(m => ({
      ...m,
      categories: [...m.categories, { id: generateId(), name: '', subcategories: [] }],
    }));
  }

  function updateCategoryName(catId, name) {
    setMonth(m => ({
      ...m,
      categories: m.categories.map(c => c.id === catId ? { ...c, name } : c),
    }));
  }

  function removeCategory(catId) {
    setMonth(m => ({ ...m, categories: m.categories.filter(c => c.id !== catId) }));
  }

  function addSubcategory(catId) {
    setMonth(m => ({
      ...m,
      categories: m.categories.map(c =>
        c.id === catId
          ? { ...c, subcategories: [...c.subcategories, { id: generateId(), name: '', allocated: '' }] }
          : c
      ),
    }));
  }

  function updateSubcategory(catId, subId, field, value) {
    setMonth(m => ({
      ...m,
      categories: m.categories.map(c =>
        c.id === catId
          ? {
              ...c,
              subcategories: c.subcategories.map(s =>
                s.id === subId ? { ...s, [field]: value } : s
              ),
            }
          : c
      ),
    }));
  }

  function removeSubcategory(catId, subId) {
    setMonth(m => ({
      ...m,
      categories: m.categories.map(c =>
        c.id === catId
          ? { ...c, subcategories: c.subcategories.filter(s => s.id !== subId) }
          : c
      ),
    }));
  }

  function handleSave() {
    setSaving(true);
    saveMonth(enterBills(month, pendingBills));
    setTimeout(() => navigate('/'), 300);
  }

  if (!month) return <div className="loading">Loading...</div>;

  const pendingBills = getPendingBills(month, bills, billTicks);

  const totalAllocated = month.categories
    .flatMap(c => c.subcategories)
    .reduce((sum, s) => sum + (parseFloat(s.allocated) || 0), 0);

  return (
    <div className="page planning-page">
      <header className="page-header">
        <h1>Plan: {month.label}</h1>
        <div className="header-meta">Total Allocated: <strong>${totalAllocated.toFixed(2)}</strong></div>
      </header>

      <div className="categories-list">
        {month.categories.map(cat => (
          <div key={cat.id} className="category-block">
            <div className="category-header">
              <input
                className="category-name-input"
                placeholder="Category name"
                value={cat.name}
                onChange={e => updateCategoryName(cat.id, e.target.value)}
              />
              <button className="btn-icon danger" onClick={() => removeCategory(cat.id)} title="Remove category">✕</button>
            </div>

            <div className="subcategories">
              {cat.subcategories.map(sub => (
                <div key={sub.id} className="subcategory-row">
                  <input
                    className="sub-name-input"
                    placeholder="Subcategory name"
                    value={sub.name}
                    onChange={e => updateSubcategory(cat.id, sub.id, 'name', e.target.value)}
                  />
                  <div className="sub-amount-wrap">
                    <span className="dollar-sign">$</span>
                    <input
                      className="sub-amount-input"
                      placeholder="0.00"
                      type="number"
                      min="0"
                      step="0.01"
                      value={sub.allocated}
                      onChange={e => updateSubcategory(cat.id, sub.id, 'allocated', e.target.value)}
                    />
                  </div>
                  <button className="btn-icon danger" onClick={() => removeSubcategory(cat.id, sub.id)} title="Remove">✕</button>
                </div>
              ))}
              <button className="btn-add-sub" onClick={() => addSubcategory(cat.id)}>+ Add Subcategory</button>
            </div>
          </div>
        ))}
      </div>

      <button className="btn-add-category" onClick={addCategory}>+ Add Category</button>

      <PlanBills pendingBills={pendingBills} onToggle={toggleBill} />

      <div className="planning-actions">
        <button className="btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save & View Budget'}
        </button>
      </div>
    </div>
  );
}
