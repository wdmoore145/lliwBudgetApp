import { useState } from 'react';
import { getGoals, saveGoal, deleteGoal, deleteContribution, getGoalTotal } from '../utils/storage';
import { formatDate, formatMonth } from '../utils/dates';
import GoalModal from '../components/GoalModal';
import ProgressRing from '../components/ProgressRing';

function goalProgress(goal) {
  const total = getGoalTotal(goal);
  const pct = goal.target ? Math.min((total / goal.target) * 100, 100) : 0;
  return { total, pct };
}

// Groups contributions by month, newest first, with the running total after each month.
function contributionsByMonth(goal) {
  const keys = [...new Set(goal.contributions.map(c => c.monthKey))].sort();
  let runningTotal = 0;
  return keys.map(key => {
    const amount = getGoalTotal(goal, key);
    runningTotal += amount;
    return { key, amount, runningTotal, entries: goal.contributions.filter(c => c.monthKey === key) };
  }).reverse();
}

export default function GoalsPage() {
  const [goals, setGoals] = useState(getGoals);
  const [openId, setOpenId] = useState(null);   // goal whose history is showing
  const [editing, setEditing] = useState(null); // goal being edited, or 'new'

  const openGoal = goals.find(g => g.id === openId);
  const totalSaved = goals.reduce((sum, g) => sum + getGoalTotal(g), 0);

  function handleSave(goal) {
    saveGoal(goal);
    setGoals(getGoals());
  }

  function handleDeleteGoal(goal) {
    if (!window.confirm(`Delete ${goal.name} and its whole history? This can't be undone.`)) return;
    deleteGoal(goal.id);
    setOpenId(null);
    setGoals(getGoals());
  }

  function handleDeleteContribution(goal, entry) {
    if (!window.confirm(`Remove $${entry.amount} from ${goal.name}?`)) return;
    deleteContribution(goal.id, entry.id);
    setGoals(getGoals());
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Goals</h1>
        <button className="btn-fab" onClick={() => setEditing('new')} title="New goal">+</button>
      </header>

      {goals.length === 0 ? (
        <p className="drilldown-empty">No goals yet. Tap + to create one, such as a house fund.</p>
      ) : (
        <>
          <div className="total-summary total-line">
            <span className="total-label">Total Saved</span>
            <strong>${totalSaved.toFixed(2)}</strong>
          </div>
          <div className="goal-list">
            {goals.map(goal => {
              const { total, pct } = goalProgress(goal);
              return (
                <button key={goal.id} type="button" className="goal-card" onClick={() => setOpenId(goal.id)}>
                  <ProgressRing name={goal.name} pct={pct} />
                  <span className="goal-card-info">
                    <span className="goal-card-name">{goal.name}</span>
                    <span className="goal-card-total">${total.toFixed(2)}</span>
                    <span className="drilldown-item-date">
                      {goal.target ? `${Math.floor(pct)}% of $${goal.target}` : 'No target'}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {openGoal && (
        <div className="drilldown-overlay" onClick={() => setOpenId(null)}>
          <div className="drilldown-panel" onClick={e => e.stopPropagation()}>
            <div className="drilldown-header">
              <div>
                <h2>{openGoal.name}</h2>
                <span className="drilldown-subtitle">
                  ${goalProgress(openGoal).total.toFixed(2)}{openGoal.target ? ` of $${openGoal.target}` : ' saved'}
                </span>
              </div>
              <div className="header-right">
                <button className="btn-secondary" onClick={() => setEditing(openGoal)}>Edit</button>
                <button className="btn-close" onClick={() => setOpenId(null)}>✕</button>
              </div>
            </div>

            <div className="goal-history">
              {openGoal.contributions.length === 0 && (
                <p className="drilldown-empty">Nothing added yet. Put money in from the Budget tab.</p>
              )}
              {contributionsByMonth(openGoal).map(month => (
                <section key={month.key}>
                  <div className="goal-month">
                    <strong>{formatMonth(month.key)}</strong>
                    <span>+${month.amount.toFixed(2)}</span>
                  </div>
                  <div className="goal-running-total">${month.runningTotal.toFixed(2)} saved by then</div>
                  {month.entries.map(entry => (
                    <div key={entry.id} className="goal-entry">
                      <span>${entry.amount}</span>
                      <span className="drilldown-item-date">Added {formatDate(entry.date)}</span>
                      <button
                        className="btn-icon danger"
                        onClick={() => handleDeleteContribution(openGoal, entry)}
                        aria-label={`Remove $${entry.amount}`}
                      >✕</button>
                    </div>
                  ))}
                </section>
              ))}
            </div>

            <button className="btn-danger-full" onClick={() => handleDeleteGoal(openGoal)}>Delete Goal</button>
          </div>
        </div>
      )}

      {editing && (
        <GoalModal
          goal={editing === 'new' ? null : editing}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
