import { useState } from 'react';
import { ordinal } from '../utils/dates';

const DUE_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

// Creates a monthly bill, or edits the one passed in.
export default function BillModal({ bill = null, defaultDay = 1, onSave, onDelete, onClose }) {
  const [name, setName] = useState(bill?.name || '');
  const [day, setDay] = useState(bill?.day || defaultDay);
  const [amount, setAmount] = useState(bill?.amount || '');
  const [error, setError] = useState('');

  function submit(e) {
    e.preventDefault();
    if (!name.trim()) return setError('Name is required.');
    if (amount !== '' && !(parseFloat(amount) >= 0.01)) return setError('Enter a valid amount, or leave it blank.');
    onSave({ id: bill?.id, name: name.trim(), day, amount: amount === '' ? null : parseFloat(amount).toFixed(2) });
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{bill ? 'Edit Bill' : 'New Bill'}</h2>
          <button className="btn-icon" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <form onSubmit={submit} className="modal-form">
          <label>
            Name
            <input placeholder="e.g. Rent" value={name} onChange={e => setName(e.target.value)} autoFocus />
          </label>
          <label>
            Due every month on the
            <select value={day} onChange={e => setDay(Number(e.target.value))}>
              {DUE_DAYS.map(d => <option key={d} value={d}>{ordinal(d)}</option>)}
            </select>
          </label>
          {day > 28 && <p className="form-hint">In shorter months, this shows on the last day.</p>}
          <label>
            Amount (optional)
            <div className="sub-amount-wrap">
              <span className="dollar-sign">$</span>
              <input type="number" min="0" step="0.01" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} />
            </div>
          </label>
          <p className="form-hint">Bills are reminders. They don't count as spending.</p>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn-primary">Save Bill</button>
          {bill && <button type="button" className="btn-danger-full" onClick={() => onDelete(bill)}>Delete Bill</button>}
        </form>
      </div>
    </div>
  );
}
