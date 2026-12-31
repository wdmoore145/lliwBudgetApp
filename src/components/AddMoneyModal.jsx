import { useState } from 'react';

// Puts money into an envelope for the month being viewed on the Budget tab.
export default function AddMoneyModal({ envelopeName, monthLabel, onAdd, onClose }) {
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  function submit(e) {
    e.preventDefault();
    const value = parseFloat(amount);
    if (!(value >= 0.01)) return setError('Enter a valid amount.');
    onAdd(value.toFixed(2));
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <h2>Add to {envelopeName}</h2>
            <span className="drilldown-subtitle">For {monthLabel}</span>
          </div>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={submit} className="modal-form">
          <label>
            Amount
            <div className="sub-amount-wrap">
              <span className="dollar-sign">$</span>
              <input type="number" min="0" step="0.01" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} autoFocus />
            </div>
          </label>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn-primary">Add Money</button>
        </form>
      </div>
    </div>
  );
}
