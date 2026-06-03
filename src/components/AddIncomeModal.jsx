import { useState } from 'react';

function todayString() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export default function AddIncomeModal({ onAdd, onClose }) {
  const [form, setForm] = useState({ source: '', amount: '', date: todayString() });
  const [error, setError] = useState('');

  function handle(field, value) {
    setForm(f => ({ ...f, [field]: value }));
  }

  function submit(e) {
    e.preventDefault();
    if (!form.source.trim()) return setError('Source is required.');
    if (!form.amount || isNaN(form.amount) || parseFloat(form.amount) <= 0) return setError('Enter a valid amount.');
    if (!form.date) return setError('Select a date.');
    onAdd({ ...form, amount: parseFloat(form.amount).toFixed(2) });
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>Add Income</h2>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={submit} className="modal-form">
          <label>
            Source
            <input placeholder="e.g. Paycheck, Freelance" value={form.source} onChange={e => handle('source', e.target.value)} autoFocus />
          </label>
          <label>
            Amount
            <div className="sub-amount-wrap">
              <span className="dollar-sign">$</span>
              <input type="number" min="0" step="0.01" placeholder="0.00" value={form.amount} onChange={e => handle('amount', e.target.value)} />
            </div>
          </label>
          <label>
            Date
            <input type="date" value={form.date} onChange={e => handle('date', e.target.value)} />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn-primary">Add Income</button>
        </form>
      </div>
    </div>
  );
}
