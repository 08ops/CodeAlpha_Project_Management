import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Avatar, Spinner } from '../components/UI';

export default function Team() {
  const { authFetch } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authFetch('/api/users').then(r => r.json()).then(d => {
      // Enrich each user with their stats
      Promise.all(d.users.map(u => authFetch(`/api/users/${u.id}`).then(r => r.json()).then(x => x.user))).then(enriched => {
        setUsers(enriched);
        setLoading(false);
      });
    });
  }, []);

  if (loading) return <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}><Spinner /></div>;

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
        {users.map(u => (
          <div key={u.id} style={{
            background: 'var(--bg2)', border: '1px solid var(--border)',
            borderRadius: 12, padding: 18, textAlign: 'center',
          }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
              <Avatar user={u} size={52} />
            </div>
            <div style={{ fontFamily: 'Syne', fontSize: 14, fontWeight: 700, marginBottom: 2 }}>{u.name}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 12 }}>{u.email}</div>
            <div style={{
              display: 'inline-block', fontSize: 10, padding: '2px 8px', borderRadius: 20,
              background: u.role === 'admin' ? 'rgba(196,168,245,.15)' : 'var(--bg4)',
              color: u.role === 'admin' ? 'var(--accent3)' : 'var(--text3)',
              marginBottom: 14, fontWeight: 600,
            }}>{u.role}</div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 20 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'Syne', fontSize: 18, fontWeight: 700 }}>{u.taskCount || 0}</div>
                <div style={{ fontSize: 10, color: 'var(--text3)' }}>Tasks</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'Syne', fontSize: 18, fontWeight: 700 }}>{u.projectCount || 0}</div>
                <div style={{ fontSize: 10, color: 'var(--text3)' }}>Projects</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
