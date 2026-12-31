import { NavLink } from 'react-router-dom';

const TABS = [
  { to: '/', icon: '💵', label: 'Budget' },
  { to: '/envelopes', icon: '✉️', label: 'Envelopes' },
  { to: '/calendar', icon: '📅', label: 'Calendar' },
];

export default function TabBar() {
  return (
    <nav className="tab-bar">
      {TABS.map(tab => (
        <NavLink key={tab.to} to={tab.to} end className="tab">
          <span className="tab-icon" aria-hidden="true">{tab.icon}</span>
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
