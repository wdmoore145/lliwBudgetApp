import { getIcon } from '../utils/icons';

const SIZE = 76;
const STROKE = 6;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// The icon for a name, inside a ring filled to pct (0 to 100).
export default function ProgressRing({ name, pct, over = false }) {
  return (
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
  );
}
