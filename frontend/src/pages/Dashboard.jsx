import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Avatar, PriorityBadge, Spinner } from '../components/UI';

export default function Dashboard() {
  const { authFetch, user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    Promise.all([
      authFetch('/api/projects').then(r => r.json()),
      authFetch('/api/tasks?mine=true').then(r => r.json()),
      authFetch('/api/users').then(r => r.json()),
    ]).then(([p, t, u]) => setData({ projects: p.projects, tasks: t.tasks, users: u.users }));
  }, []);

  if (!data) return <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}><Spinner /></div>;

  const { projects, tasks, users } = data;
  const done = tasks.filter(t => t.status === 'done').length;
  const inProgress = tasks.filter(t => t.status === 'in_progress').length;

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Active Projects', value: projects.length, color: 'var(--accent3)', sub: `${projects.length} ongoing` },
          { label: 'Tasks Completed', value: done, color: 'var(--green)', sub: 'total done' },
          { label: 'In Progress', value: inProgress, color: 'var(--amber)', sub: 'across all projects' },
          { label: 'Team Members', value: users.length, color: 'var(--blue)', sub: 'in workspace' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: '16px 18px' }}>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 3 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 16 }}>
        {/* Projects overview */}
        <div>
          <div style={sectionTitle}>Projects</div>
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
            {projects.slice(0, 5).map(p => {
              const pct = p.taskCount ? Math.round((p.doneCount / p.taskCount) * 100) : 0;
              return (
                <div key={p.id} onClick={() => navigate('/board')}
                  style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: p.color, flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 5 }}>{p.name}</div>
                    <div style={{ height: 3, background: 'var(--bg4)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: p.color, borderRadius: 3 }} />
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text3)', whiteSpace: 'nowrap' }}>{pct}% · {p.doneCount}/{p.taskCount}</div>
                  <div style={{ display: 'flex' }}>
                    {p.members?.slice(0, 3).map(m => <Avatar key={m.id} user={m} size={22} />)}
                  </div>
                </div>
              );
            })}
            {projects.length === 0 && (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--text3)', fontSize: 13 }}>No projects yet</div>
            )}
          </div>
        </div>

        {/* My tasks */}
        <div>
          <div style={sectionTitle}>My Tasks</div>
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: '0 4px' }}>
            {tasks.slice(0, 6).map(t => (
              <div key={t.id} onClick={() => navigate('/my-tasks')}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 14px', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}>
                <div style={{
                  width: 16, height: 16, borderRadius: 4, flexShrink: 0,
                  ...(t.status === 'done'
                    ? { background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }
                    : { border: '1.5px solid var(--border2)' }),
                }}>
                  {t.status === 'done' && <i className="ti ti-check" style={{ fontSize: 10, color: '#fff' }} />}
                </div>
                <div style={{ flex: 1, fontSize: 13.5, textDecoration: t.status === 'done' ? 'line-through' : 'none', color: t.status === 'done' ? 'var(--text3)' : 'var(--text)' }}>
                  {t.title}
                </div>
                <PriorityBadge priority={t.priority} />
              </div>
            ))}
            {tasks.length === 0 && (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--text3)', fontSize: 13 }}>No tasks assigned</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const sectionTitle = {
  fontFamily: 'Syne', fontSize: 12, fontWeight: 700, color: 'var(--text3)',
  letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: 10,
};
