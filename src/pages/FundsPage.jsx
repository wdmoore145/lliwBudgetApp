import { useState } from 'react';
import { getFunds, saveFund, deleteFund, deleteContribution, getFundTotal } from '../utils/storage';
import { formatDate, formatMonth } from '../utils/dates';
import FundModal from '../components/FundModal';
import ProgressRing from '../components/ProgressRing';

function fundProgress(fund) {
  const total = getFundTotal(fund);
  const pct = fund.target ? Math.min((total / fund.target) * 100, 100) : 0;
  return { total, pct };
}

// Groups contributions by month, newest first, with the running total after each month.
function contributionsByMonth(fund) {
  const keys = [...new Set(fund.contributions.map(c => c.monthKey))].sort();
  let runningTotal = 0;
  return keys.map(key => {
    const amount = getFundTotal(fund, key);
    runningTotal += amount;
    return { key, amount, runningTotal, entries: fund.contributions.filter(c => c.monthKey === key) };
  }).reverse();
}

export default function FundsPage() {
  const [funds, setFunds] = useState(getFunds);
  const [openId, setOpenId] = useState(null);   // fund whose history is showing
  const [editing, setEditing] = useState(null); // fund being edited, or 'new'

  const openFund = funds.find(f => f.id === openId);
  const totalSaved = funds.reduce((sum, f) => sum + getFundTotal(f), 0);

  function handleSave(fund) {
    saveFund(fund);
    setFunds(getFunds());
  }

  function handleDeleteFund(fund) {
    if (!window.confirm(`Delete ${fund.name} and its whole history? This can't be undone.`)) return;
    deleteFund(fund.id);
    setOpenId(null);
    setFunds(getFunds());
  }

  function handleDeleteContribution(fund, entry) {
    if (!window.confirm(`Remove $${entry.amount} from ${fund.name}?`)) return;
    deleteContribution(fund.id, entry.id);
    setFunds(getFunds());
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Funds</h1>
        <button className="btn-fab" onClick={() => setEditing('new')} title="New fund">+</button>
      </header>

      {funds.length === 0 ? (
        <p className="drilldown-empty">No funds yet. Tap + to create one, such as a house fund.</p>
      ) : (
        <>
          <div className="total-summary total-line">
            <span className="total-label">Total Saved</span>
            <strong>${totalSaved.toFixed(2)}</strong>
          </div>
          <div className="fund-list">
            {funds.map(fund => {
              const { total, pct } = fundProgress(fund);
              return (
                <button key={fund.id} type="button" className="fund-card" onClick={() => setOpenId(fund.id)}>
                  <ProgressRing name={fund.name} pct={pct} />
                  <span className="fund-card-info">
                    <span className="fund-card-name">{fund.name}</span>
                    <span className="fund-card-total">${total.toFixed(2)}</span>
                    <span className="drilldown-item-date">
                      {fund.target ? `${Math.floor(pct)}% of $${fund.target}` : 'No target'}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {openFund && (
        <div className="drilldown-overlay" onClick={() => setOpenId(null)}>
          <div className="drilldown-panel" onClick={e => e.stopPropagation()}>
            <div className="drilldown-header">
              <div>
                <h2>{openFund.name}</h2>
                <span className="drilldown-subtitle">
                  ${fundProgress(openFund).total.toFixed(2)}{openFund.target ? ` of $${openFund.target}` : ' saved'}
                </span>
              </div>
              <div className="header-right">
                <button className="btn-secondary" onClick={() => setEditing(openFund)}>Edit</button>
                <button className="btn-close" onClick={() => setOpenId(null)}>✕</button>
              </div>
            </div>

            <div className="fund-history">
              {openFund.contributions.length === 0 && (
                <p className="drilldown-empty">Nothing added yet. Put money in from the Budget tab.</p>
              )}
              {contributionsByMonth(openFund).map(month => (
                <section key={month.key}>
                  <div className="fund-month">
                    <strong>{formatMonth(month.key)}</strong>
                    <span>+${month.amount.toFixed(2)}</span>
                  </div>
                  <div className="fund-running-total">${month.runningTotal.toFixed(2)} saved by then</div>
                  {month.entries.map(entry => (
                    <div key={entry.id} className="fund-entry">
                      <span>${entry.amount}</span>
                      <span className="drilldown-item-date">Added {formatDate(entry.date)}</span>
                      <button
                        className="btn-icon danger"
                        onClick={() => handleDeleteContribution(openFund, entry)}
                        aria-label={`Remove $${entry.amount}`}
                      >✕</button>
                    </div>
                  ))}
                </section>
              ))}
            </div>

            <button className="btn-danger-full" onClick={() => handleDeleteFund(openFund)}>Delete Fund</button>
          </div>
        </div>
      )}

      {editing && (
        <FundModal
          fund={editing === 'new' ? null : editing}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
