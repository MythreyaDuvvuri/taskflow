import { BrowserRouter, Route, Routes } from 'react-router-dom';
import AppShell from './components/layout/AppShell.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import TasksPage from './pages/TasksPage.jsx';
import TrashPage from './pages/TrashPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/tasks/pending" element={<TasksPage statusView="pending" />} />
          <Route path="/tasks/completed" element={<TasksPage statusView="completed" />} />
          <Route path="/tasks/category/general" element={<TasksPage categoryView="General" />} />
          <Route path="/tasks/category/work" element={<TasksPage categoryView="Work" />} />
          <Route path="/tasks/category/personal" element={<TasksPage categoryView="Personal" />} />
          <Route path="/tasks/category/study" element={<TasksPage categoryView="Study" />} />
          <Route path="/trash" element={<TrashPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}
