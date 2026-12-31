import ProgressRing from './ProgressRing';
import { getFundTotal } from '../utils/storage';

// One fund on the Budget tab. The ring shows progress towards the target;
// the amount is what was put in for the month being viewed.
export default function FundRing({ fund, monthKey, onClick }) {
  const total = getFundTotal(fund);
  const pct = fund.target ? Math.min((total / fund.target) * 100, 100) : 0;

  return (
    <button type="button" className="ring-tile" onClick={onClick}>
      <ProgressRing name={fund.name} pct={pct} />
      <span className="ring-name">{fund.name}</span>
      <span className="ring-spent">+${getFundTotal(fund, monthKey).toFixed(2)}</span>
      <span className="ring-allowed">${total.toFixed(2)} total</span>
    </button>
  );
}
