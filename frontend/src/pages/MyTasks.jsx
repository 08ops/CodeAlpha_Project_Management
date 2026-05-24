import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { PriorityBadge, StatusBadge, Spinner, Btn } from '../components/UI';

export default function MyTasks({ onToast }) {
  const { authFetch } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    authFetch('/api/tasks?mine=true').then(r => r.json()).then(d => {
      setTasks(d.tasks || []);
      setLoading(false);
    });
  }, []);

  const toggle = async (task) => {
    const newStatus = task.status === 'done' ? 'in_progress' : 'done';
    await authFetch(`/api/tasks/${task.id}`, { method: 'PATCH', body: JSON.stringify({ status: newStatus }) });
    setTasks(t => t.map(x => x.id === task.id ? { ...x, status: newStatus } : x));
    if (newStatus === 'done') onToast('Task completed ✓');
  };

  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);

  if (loading) return <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}><Spinner /></div>;

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
      <div style={{ maxWidth: 680 }}>
        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: 4, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: 3, marginBottom: 20, width: 'fit-content' }}>
          {[['all','All'],['backlog','Backlog'],['in_progress','In Progress'],['review','Review'],['done','Done']].map(([key,label]) => (
            <button key={key} onClick={() => setFilter(key)} style={{
              padding: '5px 12px', borderRadius: 7, border: 'none', cursor: 'pointer',
              fontSize: 12.5, fontWeight: 500, transition: 'all .15s',
              background: filter === key ? 'var(--bg4)' : 'transparent',
              color: filter === key ? 'var(--text)' : 'var(--text2)',
            }}>{label}</button>
          ))}
        </div>

        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
          {filtered.length === 0 && (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--text3)', fontSize: 13 }}>No tasks here</div>
          )}
          {filtered.map(t => (
            <div key={t.id} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '11px 16px',
              borderBottom: '1px solid var(--border)', cursor: 'pointer',
            }}>
              <div
                onClick={() => toggle(t)}
                style={{
                  width: 18, height: 18, borderRadius: 5, flexShrink: 0, cursor: 'pointer',
                  ...(t.status === 'done'
                    ? { background: 'var(--green)', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }
                    : { border: '1.5px solid var(--border2)', background: 'transparent' }),
                }}>
                {t.status === 'done' && <i className="ti ti-check" style={{ fontSize: 11, color: '#fff' }} />}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{
                  fontSize: 14, fontWeight: 500, marginBottom: 3,
                  textDecoration: t.status === 'done' ? 'line-through' : 'none',
                  color: t.status === 'done' ? 'var(--text3)' : 'var(--text)',
                }}>{t.title}</div>
                {t.project && <div style={{ fontSize: 11, color: 'var(--text3)' }}>{t.project.name}</div>}
              </div>
              <StatusBadge status={t.status} />
              <PriorityBadge priority={t.priority} />
              {t.dueDate && (
                <div style={{ fontSize: 11, color: 'var(--text3)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 3 }}>
                  <i className="ti ti-calendar" style={{ fontSize: 11 }} />
                  {new Date(t.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--text3)' }}>
            {tasks.filter(t => t.status === 'done').length} of {tasks.length} tasks completed
          </div>
        </div>
      </div>
    </div>
  );
}
