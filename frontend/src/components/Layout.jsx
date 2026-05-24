import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWS } from '../context/WSContext';
import { Avatar } from './UI';

const NAV = [
  { icon: 'ti-layout-dashboard', label: 'Dashboard',  path: '/' },
  { icon: 'ti-columns',          label: 'Board',       path: '/board' },
  { icon: 'ti-folder',           label: 'Projects',    path: '/projects' },
  { icon: 'ti-users',            label: 'Team',        path: '/team' },
  { icon: 'ti-checkbox',         label: 'My Tasks',    path: '/my-tasks' },
];

export default function Layout({ children, onNewProject, notifications = [], onNotifClick }) {
  const { user, logout } = useAuth();
  const { connected } = useWS();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [notifOpen, setNotifOpen] = useState(false);
  const unread = notifications.filter(n => !n.read).length;

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Sidebar */}
      <aside style={{
        width: 220, minWidth: 220, background: 'var(--bg2)',
        borderRight: '1px solid var(--border)', display: 'flex',
        flexDirection: 'column', height: '100vh',
      }}>
        <div style={{ padding: '20px 16px 0', fontFamily: 'Syne', fontSize: 22, fontWeight: 800, color: 'var(--accent3)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: connected ? 'var(--green)' : 'var(--text3)', display: 'inline-block', transition: 'background .3s' }} title={connected ? 'Live' : 'Connecting…'} />
          cluely
        </div>

        <nav style={{ padding: '8px', flex: 1, overflowY: 'auto' }}>
          <div style={sectionLabel}>Workspace</div>
          {NAV.map(item => (
            <div key={item.path}
              onClick={() => navigate(item.path)}
              style={{
                ...navItem,
                background: pathname === item.path ? 'var(--bg3)' : 'transparent',
                color: pathname === item.path ? 'var(--accent3)' : 'var(--text2)',
              }}>
              <i className={`ti ${item.icon}`} style={{ fontSize: 16, width: 18 }} />
              {item.label}
            </div>
          ))}
        </nav>

        <div style={{ padding: '12px 8px', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 8, cursor: 'pointer' }}
            onClick={() => { if (window.confirm('Sign out?')) logout(); }}>
            <Avatar user={user} size={30} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text3)' }}>{user?.role}</div>
            </div>
            <i className="ti ti-logout" style={{ color: 'var(--text3)', fontSize: 15 }} />
          </div>
        </div>
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Topbar */}
        <header style={{
          height: 56, borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', padding: '0 24px', gap: 16,
          background: 'var(--bg)', flexShrink: 0,
        }}>
          <div style={{ fontFamily: 'Syne', fontSize: 17, fontWeight: 700, flex: 1 }}>
            {NAV.find(n => n.path === pathname)?.label || 'Cluely'}
          </div>

          {/* Notif bell */}
          <div style={{ position: 'relative' }}>
            <button onClick={() => setNotifOpen(o => !o)} style={{
              background: 'transparent', border: '1px solid var(--border2)',
              borderRadius: 8, padding: '7px 10px', color: 'var(--text2)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', position: 'relative',
            }}>
              <i className="ti ti-bell" style={{ fontSize: 16 }} />
              {unread > 0 && (
                <span style={{
                  position: 'absolute', top: 6, right: 8, width: 7, height: 7,
                  background: 'var(--red)', borderRadius: '50%', border: '2px solid var(--bg)',
                }} />
              )}
            </button>
            {notifOpen && (
              <div style={{
                position: 'absolute', top: 44, right: 0, width: 310,
                background: 'var(--bg2)', border: '1px solid var(--border2)',
                borderRadius: 14, zIndex: 50, overflow: 'hidden',
                boxShadow: '0 8px 32px rgba(0,0,0,.4)',
              }}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 14 }}>Notifications</span>
                  <span style={{ fontSize: 11, color: 'var(--accent3)', cursor: 'pointer' }} onClick={() => onNotifClick('markAll')}>Mark all read</span>
                </div>
                {notifications.length === 0 && (
                  <div style={{ padding: 20, textAlign: 'center', color: 'var(--text3)', fontSize: 13 }}>All caught up!</div>
                )}
                {notifications.slice(0, 8).map((n, i) => (
                  <div key={i} style={{
                    padding: '11px 16px', borderBottom: '1px solid var(--border)',
                    cursor: 'pointer', background: n.read ? 'transparent' : 'rgba(123,94,167,.06)',
                    display: 'flex', gap: 10, alignItems: 'flex-start',
                  }} onClick={() => onNotifClick(n)}>
                    <div style={{ width: 7, height: 7, borderRadius: '50%', background: n.read ? 'transparent' : 'var(--accent2)', marginTop: 5, flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 12.5, color: 'var(--text2)', lineHeight: 1.5 }}
                        dangerouslySetInnerHTML={{ __html: n.html }} />
                      <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2 }}>{n.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button onClick={onNewProject} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'var(--accent)', color: '#fff', border: 'none',
            borderRadius: 8, padding: '7px 14px', fontSize: 13, fontWeight: 500,
            cursor: 'pointer',
          }}>
            <i className="ti ti-plus" style={{ fontSize: 15 }} /> New Project
          </button>
        </header>

        {children}
      </div>

      {/* Click outside to close notif */}
      {notifOpen && <div onClick={() => setNotifOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 40 }} />}
    </div>
  );
}

const navItem = {
  display: 'flex', alignItems: 'center', gap: 10,
  padding: '8px 10px', borderRadius: 8, cursor: 'pointer',
  fontSize: 13.5, transition: 'all .15s', marginBottom: 2,
};
const sectionLabel = {
  fontSize: 10, fontWeight: 600, color: 'var(--text3)',
  letterSpacing: '1.2px', textTransform: 'uppercase',
  padding: '12px 8px 6px',
};
