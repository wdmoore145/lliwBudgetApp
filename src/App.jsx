import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ViewingPage from './pages/ViewingPage';
import PlanningPage from './pages/PlanningPage';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ViewingPage />} />
        <Route path="/plan" element={<PlanningPage />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}
