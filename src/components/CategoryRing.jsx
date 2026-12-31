import { getIcon } from '../utils/icons';

const SIZE = 76;
const STROKE = 6;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// One subcategory: an icon inside a ring that fills as its money is spent.
export default function CategoryRing({ name, spent, allocated, onClick }) {
  const pct = allocated > 0 ? Math.min((spent / allocated) * 100, 100) : 0;
  const over = allocated > 0 && spent > allocated;

  return (
    <button type="button" className="ring-tile" onClick={onClick}>
      <span className="ring">
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
          <circle className="ring-track" cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} strokeWidth={STROKE} />
          {pct > 0 && (
            <circle
              className={`ring-fill ${over ? 'ring-over' : ''}`}
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              strokeWidth={STROKE}
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - pct / 100)}
            />
          )}
        </svg>
        <span className="ring-icon" aria-hidden="true">{getIcon(name)}</span>
      </span>
      <span className="ring-name">{name}</span>
      <span className={`ring-spent ${over ? 'amount-over' : ''}`}>${spent.toFixed(2)}</span>
      <span className="ring-allowed">of ${allocated.toFixed(2)}</span>
    </button>
  );
}
