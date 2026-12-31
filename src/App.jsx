import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import ViewingPage from './pages/ViewingPage';
import PlanningPage from './pages/PlanningPage';
import EnvelopesPage from './pages/EnvelopesPage';
import CalendarPage from './pages/CalendarPage';
import TabBar from './components/TabBar';
import './index.css';

// Only the area above the tab bar scrolls, so the bar can't move with the page.
// The key gives each tab a fresh scroll area, starting at the top.
function TabLayout() {
  const { pathname } = useLocation();
  return (
    <div className="tab-layout">
      <div key={pathname} className="tab-content">
        <Outlet />
      </div>
      <TabBar />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<TabLayout />}>
          <Route path="/" element={<ViewingPage />} />
          <Route path="/envelopes" element={<EnvelopesPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
        </Route>
        {/* No tab bar here: switching tabs mid-edit would lose unsaved changes */}
        <Route path="/plan" element={<PlanningPage />} />
        <Route path="/plan/:monthKey" element={<PlanningPage />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}
