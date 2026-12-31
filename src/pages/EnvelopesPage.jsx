import { useState } from 'react';
import { getEnvelopes, saveEnvelope, deleteEnvelope, deleteContribution, getEnvelopeTotal } from '../utils/storage';
import { formatDate, formatMonth } from '../utils/dates';
import EnvelopeModal from '../components/EnvelopeModal';
import ProgressRing from '../components/ProgressRing';

function envelopeProgress(envelope) {
  const total = getEnvelopeTotal(envelope);
  const pct = envelope.target ? Math.min((total / envelope.target) * 100, 100) : 0;
  return { total, pct };
}

// Groups contributions by month, newest first, with the running total after each month.
function contributionsByMonth(envelope) {
  const keys = [...new Set(envelope.contributions.map(c => c.monthKey))].sort();
  let runningTotal = 0;
  return keys.map(key => {
    const amount = getEnvelopeTotal(envelope, key);
    runningTotal += amount;
    return { key, amount, runningTotal, entries: envelope.contributions.filter(c => c.monthKey === key) };
  }).reverse();
}

export default function EnvelopesPage() {
  const [envelopes, setEnvelopes] = useState(getEnvelopes);
  const [openId, setOpenId] = useState(null);   // envelope whose history is showing
  const [editing, setEditing] = useState(null); // envelope being edited, or 'new'

  const openEnvelope = envelopes.find(e => e.id === openId);
  const totalSaved = envelopes.reduce((sum, e) => sum + getEnvelopeTotal(e), 0);

  function handleSave(envelope) {
    saveEnvelope(envelope);
    setEnvelopes(getEnvelopes());
  }

  function handleDeleteEnvelope(envelope) {
    if (!window.confirm(`Delete ${envelope.name} and its whole history? This can't be undone.`)) return;
    deleteEnvelope(envelope.id);
    setOpenId(null);
    setEnvelopes(getEnvelopes());
  }

  function handleDeleteContribution(envelope, entry) {
    if (!window.confirm(`Remove $${entry.amount} from ${envelope.name}?`)) return;
    deleteContribution(envelope.id, entry.id);
    setEnvelopes(getEnvelopes());
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Envelopes</h1>
        <button className="btn-fab" onClick={() => setEditing('new')} title="New envelope">+</button>
      </header>

      {envelopes.length === 0 ? (
        <p className="drilldown-empty">No envelopes yet. Tap + to create one, such as a house fund.</p>
      ) : (
        <>
          <div className="total-summary total-line">
            <span className="total-label">Total Saved</span>
            <strong>${totalSaved.toFixed(2)}</strong>
          </div>
          <div className="envelope-list">
            {envelopes.map(envelope => {
              const { total, pct } = envelopeProgress(envelope);
              return (
                <button key={envelope.id} type="button" className="envelope-card" onClick={() => setOpenId(envelope.id)}>
                  <ProgressRing name={envelope.name} pct={pct} />
                  <span className="envelope-card-info">
                    <span className="envelope-card-name">{envelope.name}</span>
                    <span className="envelope-card-total">${total.toFixed(2)}</span>
                    <span className="drilldown-item-date">
                      {envelope.target ? `${Math.floor(pct)}% of $${envelope.target}` : 'No target'}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {openEnvelope && (
        <div className="drilldown-overlay" onClick={() => setOpenId(null)}>
          <div className="drilldown-panel" onClick={e => e.stopPropagation()}>
            <div className="drilldown-header">
              <div>
                <h2>{openEnvelope.name}</h2>
                <span className="drilldown-subtitle">
                  ${envelopeProgress(openEnvelope).total.toFixed(2)}{openEnvelope.target ? ` of $${openEnvelope.target}` : ' saved'}
                </span>
              </div>
              <div className="header-right">
                <button className="btn-secondary" onClick={() => setEditing(openEnvelope)}>Edit</button>
                <button className="btn-close" onClick={() => setOpenId(null)}>✕</button>
              </div>
            </div>

            <div className="envelope-history">
              {openEnvelope.contributions.length === 0 && (
                <p className="drilldown-empty">Nothing added yet. Put money in from the Budget tab.</p>
              )}
              {contributionsByMonth(openEnvelope).map(month => (
                <section key={month.key}>
                  <div className="envelope-month">
                    <strong>{formatMonth(month.key)}</strong>
                    <span>+${month.amount.toFixed(2)}</span>
                  </div>
                  <div className="envelope-running-total">${month.runningTotal.toFixed(2)} saved by then</div>
                  {month.entries.map(entry => (
                    <div key={entry.id} className="envelope-entry">
                      <span>${entry.amount}</span>
                      <span className="drilldown-item-date">Added {formatDate(entry.date)}</span>
                      <button
                        className="btn-icon danger"
                        onClick={() => handleDeleteContribution(openEnvelope, entry)}
                        aria-label={`Remove $${entry.amount}`}
                      >✕</button>
                    </div>
                  ))}
                </section>
              ))}
            </div>

            <button className="btn-danger-full" onClick={() => handleDeleteEnvelope(openEnvelope)}>Delete Envelope</button>
          </div>
        </div>
      )}

      {editing && (
        <EnvelopeModal
          envelope={editing === 'new' ? null : editing}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
