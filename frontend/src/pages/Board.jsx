import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useWS } from '../context/WSContext';
import { Avatar, PriorityBadge, StatusBadge, Modal, Input, Textarea, Select, Btn, Spinner } from '../components/UI';

const COLS = [
  { key: 'backlog',     label: 'Backlog',     color: '#5e5d70' },
  { key: 'in_progress', label: 'In Progress', color: '#9b7fd4' },
  { key: 'review',      label: 'Review',      color: '#f59e0b' },
  { key: 'done',        label: 'Done',        color: '#22c55e' },
];

export default function Board({ onToast }) {
  const { authFetch, user } = useAuth();
  const { subscribe } = useWS();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [filterProject, setFilterProject] = useState('');
  const [addModal, setAddModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', projectId: '', assigneeId: '', priority: 'medium', dueDate: '' });
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    const [pt, pp, pu] = await Promise.all([
      authFetch('/api/tasks').then(r => r.json()),
      authFetch('/api/projects').then(r => r.json()),
      authFetch('/api/users').then(r => r.json()),
    ]);
    setTasks(pt.tasks || []);
    setProjects(pp.projects || []);
    setUsers(pu.users || []);
    setLoading(false);
  }, [authFetch]);

  useEffect(() => { loadAll(); }, [loadAll]);

  useEffect(() => {
    if (!subscribe) return;
    return subscribe(msg => {
      if (msg.type === 'TASK_CREATED') setTasks(t => [...t, msg.task]);
      if (msg.type === 'TASK_UPDATED') setTasks(t => t.map(x => x.id === msg.task.id ? msg.task : x));
      if (msg.type === 'TASK_DELETED') setTasks(t => t.filter(x => x.id !== msg.taskId));
      if (msg.type === 'COMMENT_ADDED' && selected?.id === msg.taskId) setComments(c => [...c, msg.comment]);
    });
  }, [subscribe, selected]);

  const openTask = async (task) => {
    setSelected(task);
    const r = await authFetch(`/api/tasks/${task.id}/comments`);
    const d = await r.json();
    setComments(d.comments || []);
  };

  const sendComment = async () => {
    if (!commentText.trim() || !selected) return;
    await authFetch(`/api/tasks/${selected.id}/comments`, {
      method: 'POST', body: JSON.stringify({ text: commentText }),
    });
    setCommentText('');
    onToast('Comment posted');
  };

  const moveTask = async (task, status) => {
    await authFetch(`/api/tasks/${task.id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
    setTasks(t => t.map(x => x.id === task.id ? { ...x, status } : x));
    if (selected?.id === task.id) setSelected(s => ({ ...s, status }));
    onToast(`Moved to ${status.replace('_', ' ')}`);
  };

  const createTask = async () => {
    if (!newTask.title || !newTask.projectId) return;
    await authFetch('/api/tasks', { method: 'POST', body: JSON.stringify(newTask) });
    setAddModal(false);
    setNewTask({ title: '', description: '', projectId: '', assigneeId: '', priority: 'medium', dueDate: '' });
    onToast('Task created');
  };

  const filtered = filterProject ? tasks.filter(t => t.projectId === filterProject) : tasks;

  if (loading) return <div style={{ flex: 1, overflow: 'hidden', display: 'flex' }}><div style={{ flex: 1, padding: 24 }}><Spinner /></div></div>;

  return (
    <div style={{ flex: 1, overflow: 'hidden', display: 'flex' }}>
      {/* Board columns */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '12px 24px 0', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <select value={filterProject} onChange={e => setFilterProject(e.target.value)} style={{
            background: 'var(--bg2)', border: '1px solid var(--border2)',
            borderRadius: 8, padding: '6px 10px', color: 'var(--text)', fontSize: 13, outline: 'none',
          }}>
            <option value="">All Projects</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <Btn small onClick={() => setAddModal(true)}><i className="ti ti-plus" /> Add Task</Btn>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, padding: 16, overflowX: 'auto', flex: 1, paddingBottom: 16 }}>
          {COLS.map(col => {
            const colTasks = filtered.filter(t => t.status === col.key);
            return (
              <div key={col.key} style={{
                minWidth: 268, width: 268, background: 'var(--bg2)',
                border: '1px solid var(--border)', borderRadius: 12,
                display: 'flex', flexDirection: 'column', maxHeight: '100%',
              }}>
                <div style={{ padding: '13px 16px 10px', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: col.color }} />
                  <span style={{ fontFamily: 'Syne', fontSize: 13, fontWeight: 700, flex: 1 }}>{col.label}</span>
                  <span style={{ fontSize: 11, color: 'var(--text3)', background: 'var(--bg4)', padding: '1px 7px', borderRadius: 20 }}>{colTasks.length}</span>
                </div>
                <div style={{ padding: '0 10px 10px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {colTasks.map(task => (
                    <div key={task.id}
                      onClick={() => openTask(task)}
                      style={{
                        background: selected?.id === task.id ? 'var(--bg3)' : 'var(--bg3)',
                        border: `1px solid ${selected?.id === task.id ? 'var(--accent2)' : 'var(--border)'}`,
                        borderRadius: 10, padding: 12, cursor: 'pointer', transition: 'all .15s',
                        opacity: task.status === 'done' ? 0.6 : 1,
                      }}>
                      <div style={{ fontSize: 13.5, fontWeight: 500, marginBottom: 8, lineHeight: 1.4, textDecoration: task.status === 'done' ? 'line-through' : 'none', color: task.status === 'done' ? 'var(--text2)' : 'var(--text)' }}>
                        {task.title}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <PriorityBadge priority={task.priority} />
                        {task.project && (
                          <span style={{ fontSize: 10, padding: '2px 7px', borderRadius: 20, background: 'var(--bg4)', color: 'var(--text3)' }}>
                            {task.project.name}
                          </span>
                        )}
                        {task.commentCount > 0 && (
                          <span style={{ fontSize: 10, color: 'var(--text3)', display: 'flex', alignItems: 'center', gap: 2 }}>
                            <i className="ti ti-message" style={{ fontSize: 11 }} />{task.commentCount}
                          </span>
                        )}
                        {task.assignee && <div style={{ marginLeft: 'auto' }}><Avatar user={task.assignee} size={20} /></div>}
                      </div>
                      {task.dueDate && (
                        <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 7, display: 'flex', alignItems: 'center', gap: 3 }}>
                          <i className="ti ti-calendar" style={{ fontSize: 11 }} />
                          Due {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detail panel */}
      {selected && (
        <div style={{
          width: 380, background: 'var(--bg2)', borderLeft: '1px solid var(--border)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden', flexShrink: 0,
        }}>
          <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border)', position: 'relative' }}>
            <div style={{ paddingRight: 28 }}>
              <div style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 700, lineHeight: 1.3, marginBottom: 12 }}>{selected.title}</div>
              <StatusBadge status={selected.status} />
            </div>
            <button onClick={() => setSelected(null)} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', color: 'var(--text3)', fontSize: 20, cursor: 'pointer' }}>
              <i className="ti ti-x" />
            </button>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 14 }}>
              {[
                { label: 'Priority', value: <PriorityBadge priority={selected.priority} /> },
                { label: 'Assignee', value: selected.assignee ? <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Avatar user={selected.assignee} size={18} /><span style={{ fontSize: 12 }}>{selected.assignee.name}</span></div> : <span style={{ fontSize: 12, color: 'var(--text3)' }}>Unassigned</span> },
                { label: 'Project',  value: <span style={{ fontSize: 12 }}>{selected.project?.name || '—'}</span> },
                { label: 'Due date', value: <span style={{ fontSize: 12, color: selected.dueDate ? 'var(--text)' : 'var(--text3)' }}>{selected.dueDate ? new Date(selected.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'None'}</span> },
              ].map(p => (
                <div key={p.label} style={{ background: 'var(--bg3)', borderRadius: 8, padding: '7px 10px' }}>
                  <div style={{ fontSize: 10, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 3 }}>{p.label}</div>
                  {p.value}
                </div>
              ))}
            </div>
            {/* Move buttons */}
            <div style={{ display: 'flex', gap: 4, marginTop: 10, flexWrap: 'wrap' }}>
              {COLS.filter(c => c.key !== selected.status).map(c => (
                <button key={c.key} onClick={() => moveTask(selected, c.key)} style={{
                  fontSize: 10, padding: '3px 8px', borderRadius: 6,
                  background: 'var(--bg4)', border: '1px solid var(--border2)',
                  color: 'var(--text2)', cursor: 'pointer',
                }}>→ {c.label}</button>
              ))}
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
            <div style={{ marginBottom: 20 }}>
              <div style={sectionLabel}>Description</div>
              <div style={{ fontSize: 13.5, color: 'var(--text2)', lineHeight: 1.6 }}>
                {selected.description || <span style={{ color: 'var(--text3)' }}>No description</span>}
              </div>
            </div>
            <div>
              <div style={sectionLabel}>Comments · {comments.length}</div>
              {comments.map(c => (
                <div key={c.id} style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                  <Avatar user={c.author} size={28} />
                  <div style={{ background: 'var(--bg3)', borderRadius: '10px 10px 10px 2px', padding: '10px 12px', flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: c.author?.color || 'var(--text)', marginBottom: 4 }}>{c.author?.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.5 }}>{c.text}</div>
                    <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 4 }}>{new Date(c.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, alignItems: 'flex-end' }}>
            <Avatar user={user} size={28} />
            <textarea
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendComment(); } }}
              placeholder="Add a comment…"
              rows={1}
              style={{
                flex: 1, background: 'var(--bg3)', border: '1px solid var(--border2)',
                borderRadius: 10, padding: '9px 12px', color: 'var(--text)', fontSize: 13,
                resize: 'none', minHeight: 38, outline: 'none',
              }}
            />
            <button onClick={sendComment} style={{
              width: 34, height: 34, borderRadius: 8, background: 'var(--accent)',
              border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <i className="ti ti-send" style={{ color: '#fff', fontSize: 15 }} />
            </button>
          </div>
        </div>
      )}

      {/* Add task modal */}
      <Modal open={addModal} onClose={() => setAddModal(false)} title="Create task">
        <Input label="Title *" value={newTask.title} onChange={e => setNewTask(n => ({ ...n, title: e.target.value }))} placeholder="What needs to be done?" />
        <Textarea label="Description" value={newTask.description} onChange={e => setNewTask(n => ({ ...n, description: e.target.value }))} placeholder="Optional details…" />
        <Select label="Project *" value={newTask.projectId} onChange={e => setNewTask(n => ({ ...n, projectId: e.target.value }))}>
          <option value="">Select project…</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
        <Select label="Assignee" value={newTask.assigneeId} onChange={e => setNewTask(n => ({ ...n, assigneeId: e.target.value }))}>
          <option value="">Unassigned</option>
          {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
        </Select>
        <Select label="Priority" value={newTask.priority} onChange={e => setNewTask(n => ({ ...n, priority: e.target.value }))}>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </Select>
        <Input label="Due date" type="date" value={newTask.dueDate} onChange={e => setNewTask(n => ({ ...n, dueDate: e.target.value }))} />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
          <Btn onClick={() => setAddModal(false)}>Cancel</Btn>
          <Btn variant="primary" onClick={createTask} disabled={!newTask.title || !newTask.projectId}>Create task</Btn>
        </div>
      </Modal>
    </div>
  );
}

const sectionLabel = { fontSize: 11, fontWeight: 600, color: 'var(--text3)', letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: 10 };
