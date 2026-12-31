import ProgressRing from './ProgressRing';
import { getGoalTotal } from '../utils/storage';

// One goal on the Budget tab. The ring shows progress towards the target;
// the amount is what was put in for the month being viewed.
export default function GoalRing({ goal, monthKey, onClick }) {
  const total = getGoalTotal(goal);
  const pct = goal.target ? Math.min((total / goal.target) * 100, 100) : 0;

  return (
    <button type="button" className="ring-tile" onClick={onClick}>
      <ProgressRing name={goal.name} pct={pct} />
      <span className="ring-name">{goal.name}</span>
      <span className="ring-spent">+${getGoalTotal(goal, monthKey).toFixed(2)}</span>
      <span className="ring-allowed">${total.toFixed(2)} total</span>
    </button>
  );
}
