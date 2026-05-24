import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useWS } from '../context/WSContext';
import { Avatar, Modal, Input, Textarea, Btn, Spinner } from '../components/UI';

const COLORS = ['#7b5ea7','#14b8a6','#f59e0b','#ef4444','#22c55e','#3b82f6'];

export default function Projects({ onToast }) {
  const { authFetch } = useAuth();
  const { subscribe } = useWS();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', color: COLORS[0], memberEmails: '' });

  const load = async () => {
    const r = await authFetch('/api/projects').then(r => r.json());
    setProjects(r.projects || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!subscribe) return;
    return subscribe(msg => {
      if (msg.type === 'PROJECT_CREATED') setProjects(p => [...p, msg.project]);
    });
  }, [subscribe]);

  const create = async () => {
    if (!form.name) return;
    const emails = form.memberEmails.split(',').map(e => e.trim()).filter(Boolean);
    await authFetch('/api/projects', { method: 'POST', body: JSON.stringify({ ...form, memberEmails: emails }) });
    setModal(false);
    setForm({ name: '', description: '', color: COLORS[0], memberEmails: '' });
    load();
    onToast('Project created!');
  };

  if (loading) return <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}><Spinner /></div>;

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
        {projects.map(p => {
          const pct = p.taskCount ? Math.round((p.doneCount / p.taskCount) * 100) : 0;
          return (
            <div key={p.id} style={{
              background: 'var(--bg2)', border: '1px solid var(--border)',
              borderRadius: 14, padding: 20, position: 'relative', overflow: 'hidden',
              cursor: 'pointer', transition: 'all .15s',
            }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: p.color }} />
              <div style={{ fontFamily: 'Syne', fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{p.name}</div>
              <div style={{ fontSize: 12.5, color: 'var(--text2)', lineHeight: 1.5, marginBottom: 14, minHeight: 36 }}>{p.description || 'No description'}</div>
              <div style={{ height: 4, background: 'var(--bg4)', borderRadius: 4, marginBottom: 5, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${pct}%`, background: p.color, borderRadius: 4, transition: 'width .5s' }} />
              </div>
              <div style={{ fontSize: 11, color: 'var(--text3)', display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <span>Progress</span><span>{pct}%</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ display: 'flex' }}>
                  {p.members?.slice(0, 4).map(m => <Avatar key={m.id} user={m} size={22} />)}
                </div>
                <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text3)', display: 'flex', alignItems: 'center', gap: 3 }}>
                  <i className="ti ti-checkbox" style={{ fontSize: 12 }} /> {p.doneCount}/{p.taskCount}
                </span>
              </div>
            </div>
          );
        })}

        {/* Create new */}
        <div onClick={() => setModal(true)} style={{
          background: 'var(--bg2)', border: '1.5px dashed var(--border2)',
          borderRadius: 14, padding: 20, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 160,
          transition: 'all .15s',
        }}>
          <div style={{ textAlign: 'center' }}>
            <i className="ti ti-plus" style={{ fontSize: 28, color: 'var(--text3)' }} />
            <div style={{ fontSize: 13, color: 'var(--text3)', marginTop: 6 }}>New project</div>
          </div>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Create project">
        <Input label="Project name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Mobile App v2" />
        <Textarea label="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="What's this project about?" />
        <div style={{ marginBottom: 14 }}>
          <label style={{ display: 'block', fontSize: 12, color: 'var(--text2)', marginBottom: 8, fontWeight: 500 }}>Color</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {COLORS.map(c => (
              <div key={c} onClick={() => setForm(f => ({ ...f, color: c }))} style={{
                width: 24, height: 24, borderRadius: '50%', background: c, cursor: 'pointer',
                border: form.color === c ? '2.5px solid #fff' : '2px solid transparent',
                transform: form.color === c ? 'scale(1.15)' : 'scale(1)',
                transition: 'all .15s',
              }} />
            ))}
          </div>
        </div>
        <Input label="Invite members (comma-separated emails)" value={form.memberEmails} onChange={e => setForm(f => ({ ...f, memberEmails: e.target.value }))} placeholder="sara@cluely.app, marcus@cluely.app" />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
          <Btn onClick={() => setModal(false)}>Cancel</Btn>
          <Btn variant="primary" onClick={create} disabled={!form.name}>Create project</Btn>
        </div>
      </Modal>
    </div>
  );
}
