import { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WSProvider } from './context/WSContext';
import { useWS } from './context/WSContext';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import Board from './pages/Board';
import Projects from './pages/Projects';
import Team from './pages/Team';
import MyTasks from './pages/MyTasks';
import { Toast, Modal, Input, Textarea, Btn, Select } from './components/UI';
import './index.css';

function AppShell() {
  const { user, loading, authFetch } = useAuth();
  const { subscribe } = useWS();
  const [toast, setToast] = useState('');
  const [notifications, setNotifications] = useState([
    { html: '<strong>Marcus T.</strong> marked "API auth middleware" as ready for review', time: '45 min ago', read: false },
    { html: '<strong>Sara R.</strong> commented on your task "New onboarding flow"', time: '1 hr ago', read: false },
    { html: 'Task "Database migration" is due <strong>tomorrow</strong>', time: '2 hrs ago', read: false },
    { html: '<strong>Julia L.</strong> created project "Marketing Q3"', time: '3 hrs ago', read: true },
  ]);
  const [newProjModal, setNewProjModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', color: '#7b5ea7', memberEmails: '' });

  useEffect(() => {
    if (!subscribe) return;
    return subscribe(msg => {
      const notifMap = {
        TASK_CREATED:   t => ({ html: `New task <strong>${t.task?.title}</strong> created`, time: 'Just now', read: false }),
        TASK_UPDATED:   t => ({ html: `Task <strong>${t.task?.title}</strong> updated to <strong>${t.task?.status?.replace('_',' ')}</strong>`, time: 'Just now', read: false }),
        COMMENT_ADDED:  t => ({ html: `New comment on <strong>${t.taskId}</strong>`, time: 'Just now', read: false }),
        PROJECT_CREATED:t => ({ html: `Project <strong>${t.project?.name}</strong> created`, time: 'Just now', read: false }),
      };
      const fn = notifMap[msg.type];
      if (fn) setNotifications(n => [fn(msg), ...n].slice(0, 20));
    });
  }, [subscribe]);

  const handleNotif = (n) => {
    if (n === 'markAll') {
      setNotifications(prev => prev.map(x => ({ ...x, read: true })));
    }
  };

  const createProject = async () => {
    if (!form.name) return;
    const emails = form.memberEmails.split(',').map(e => e.trim()).filter(Boolean);
    await authFetch('/api/projects', { method: 'POST', body: JSON.stringify({ ...form, memberEmails: emails }) });
    setNewProjModal(false);
    setForm({ name: '', description: '', color: '#7b5ea7', memberEmails: '' });
    setToast('Project created!');
  };

  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div style={{ fontFamily: 'Syne', fontSize: 24, fontWeight: 800, color: 'var(--accent3)' }}>● cluely</div>
    </div>
  );

  if (!user) return <AuthPage />;

  const shared = { onToast: setToast };

  return (
    <BrowserRouter>
      <Layout
        onNewProject={() => setNewProjModal(true)}
        notifications={notifications}
        onNotifClick={handleNotif}
      >
        <Routes>
          <Route path="/"         element={<Dashboard {...shared} />} />
          <Route path="/board"    element={<Board {...shared} />} />
          <Route path="/projects" element={<Projects {...shared} />} />
          <Route path="/team"     element={<Team {...shared} />} />
          <Route path="/my-tasks" element={<MyTasks {...shared} />} />
          <Route path="*"         element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>

      {/* Global new project modal */}
      <Modal open={newProjModal} onClose={() => setNewProjModal(false)} title="Create project">
        <Input label="Project name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Mobile App v2" />
        <Textarea label="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="What's this project about?" />
        <div style={{ marginBottom: 14 }}>
          <label style={{ display: 'block', fontSize: 12, color: 'var(--text2)', marginBottom: 8, fontWeight: 500 }}>Color</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {['#7b5ea7','#14b8a6','#f59e0b','#ef4444','#22c55e','#3b82f6'].map(c => (
              <div key={c} onClick={() => setForm(f => ({ ...f, color: c }))} style={{
                width: 24, height: 24, borderRadius: '50%', background: c, cursor: 'pointer',
                border: form.color === c ? '2.5px solid #fff' : '2px solid transparent',
                transform: form.color === c ? 'scale(1.15)' : 'scale(1)', transition: 'all .15s',
              }} />
            ))}
          </div>
        </div>
        <Input label="Invite members (comma-separated emails)" value={form.memberEmails} onChange={e => setForm(f => ({ ...f, memberEmails: e.target.value }))} placeholder="sara@cluely.app, marcus@cluely.app" />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
          <Btn onClick={() => setNewProjModal(false)}>Cancel</Btn>
          <Btn variant="primary" onClick={createProject} disabled={!form.name}>Create project</Btn>
        </div>
      </Modal>

      <Toast message={toast} onHide={() => setToast('')} />
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <WSProvider>
        <AppShell />
      </WSProvider>
    </AuthProvider>
  );
}
