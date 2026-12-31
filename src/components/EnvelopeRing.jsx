import ProgressRing from './ProgressRing';
import { getEnvelopeTotal } from '../utils/storage';

// One envelope on the Budget tab. The ring shows progress towards the target;
// the amount is what was put in for the month being viewed.
export default function EnvelopeRing({ envelope, monthKey, onClick }) {
  const total = getEnvelopeTotal(envelope);
  const pct = envelope.target ? Math.min((total / envelope.target) * 100, 100) : 0;

  return (
    <button type="button" className="ring-tile" onClick={onClick}>
      <ProgressRing name={envelope.name} pct={pct} />
      <span className="ring-name">{envelope.name}</span>
      <span className="ring-spent">+${getEnvelopeTotal(envelope, monthKey).toFixed(2)}</span>
      <span className="ring-allowed">${total.toFixed(2)} total</span>
    </button>
  );
}
