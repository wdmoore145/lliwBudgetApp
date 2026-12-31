import { useState } from 'react';

// Creates an envelope, or edits the one passed in.
export default function EnvelopeModal({ envelope = null, onSave, onClose }) {
  const [name, setName] = useState(envelope?.name || '');
  const [target, setTarget] = useState(envelope?.target || '');
  const [error, setError] = useState('');

  function submit(e) {
    e.preventDefault();
    if (!name.trim()) return setError('Name is required.');
    if (target !== '' && !(parseFloat(target) >= 0.01)) return setError('Enter a valid target, or leave it blank.');
    onSave({ id: envelope?.id, name: name.trim(), target: target === '' ? null : parseFloat(target).toFixed(2) });
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{envelope ? 'Edit Envelope' : 'New Envelope'}</h2>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={submit} className="modal-form">
          <label>
            Name
            <input placeholder="e.g. House Fund" value={name} onChange={e => setName(e.target.value)} autoFocus />
          </label>
          <label>
            Target (optional)
            <div className="sub-amount-wrap">
              <span className="dollar-sign">$</span>
              <input type="number" min="0" step="0.01" placeholder="0.00" value={target} onChange={e => setTarget(e.target.value)} />
            </div>
          </label>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn-primary">Save Envelope</button>
        </form>
      </div>
    </div>
  );
}
