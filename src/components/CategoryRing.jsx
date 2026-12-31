import ProgressRing from './ProgressRing';

// One subcategory: an icon inside a ring that fills as its money is spent.
export default function CategoryRing({ name, spent, allocated, onClick }) {
  const pct = allocated > 0 ? Math.min((spent / allocated) * 100, 100) : 0;
  const over = allocated > 0 && spent > allocated;

  return (
    <button type="button" className="ring-tile" onClick={onClick}>
      <ProgressRing name={name} pct={pct} over={over} />
      <span className="ring-name">{name}</span>
      <span className={`ring-spent ${over ? 'amount-over' : ''}`}>${spent.toFixed(2)}</span>
      <span className="ring-allowed">of ${allocated.toFixed(2)}</span>
    </button>
  );
}
