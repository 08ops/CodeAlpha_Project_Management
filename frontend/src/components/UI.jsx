import React from 'react';

// ── Avatar ───────────────────────────────────────────────────────────────────
export function Avatar({ user, size = 32 }) {
  if (!user) return null;
  const bg = user.color || '#7b5ea7';
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: bg + '33', color: bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.35, fontWeight: 700,
      fontFamily: 'Syne, sans-serif', flexShrink: 0,
    }}>
      {user.initials || user.name?.slice(0, 2).toUpperCase()}
    </div>
  );
}

// ── Priority badge ───────────────────────────────────────────────────────────
const PRIORITY = {
  high:   { label: 'High',   bg: 'rgba(239,68,68,.15)',   color: '#f87171' },
  medium: { label: 'Med',    bg: 'rgba(245,158,11,.15)',  color: '#fbbf24' },
  low:    { label: 'Low',    bg: 'rgba(34,197,94,.15)',   color: '#4ade80' },
};
export function PriorityBadge({ priority }) {
  const p = PRIORITY[priority] || PRIORITY.medium;
  return (
    <span style={{
      fontSize: 10, padding: '2px 7px', borderRadius: 20,
      background: p.bg, color: p.color, fontWeight: 600,
    }}>{p.label}</span>
  );
}

// ── Status badge ─────────────────────────────────────────────────────────────
const STATUS = {
  backlog:     { label: 'Backlog',     color: '#5e5d70' },
  in_progress: { label: 'In Progress', color: '#9b7fd4' },
  review:      { label: 'Review',      color: '#f59e0b' },
  done:        { label: 'Done',        color: '#22c55e' },
};
export function StatusBadge({ status }) {
  const s = STATUS[status] || STATUS.backlog;
  return (
    <span style={{
      fontSize: 11, padding: '2px 8px', borderRadius: 20,
      background: s.color + '22', color: s.color, fontWeight: 600,
    }}>{s.label}</span>
  );
}

// ── Button ───────────────────────────────────────────────────────────────────
export function Btn({ children, variant = 'ghost', onClick, style, disabled, type = 'button', small }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    padding: small ? '5px 10px' : '7px 14px',
    borderRadius: 8, border: 'none', cursor: disabled ? 'not-allowed' : 'pointer',
    fontSize: small ? 12 : 13, fontWeight: 500, transition: 'all .15s',
    opacity: disabled ? 0.5 : 1,
  };
  const variants = {
    primary: { background: 'var(--accent)', color: '#fff' },
    ghost:   { background: 'transparent', color: 'var(--text2)', border: '1px solid var(--border2)' },
    danger:  { background: 'rgba(239,68,68,.15)', color: '#f87171', border: '1px solid rgba(239,68,68,.3)' },
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      style={{ ...base, ...variants[variant], ...style }}>
      {children}
    </button>
  );
}

// ── Input ────────────────────────────────────────────────────────────────────
export function Input({ label, ...props }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={{ display: 'block', fontSize: 12, color: 'var(--text2)', marginBottom: 5, fontWeight: 500 }}>{label}</label>}
      <input {...props} style={{
        width: '100%', background: 'var(--bg3)', border: '1px solid var(--border2)',
        borderRadius: 8, padding: '9px 12px', color: 'var(--text)', fontSize: 13.5,
        outline: 'none', ...props.style,
      }} />
    </div>
  );
}

// ── Textarea ─────────────────────────────────────────────────────────────────
export function Textarea({ label, ...props }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={{ display: 'block', fontSize: 12, color: 'var(--text2)', marginBottom: 5, fontWeight: 500 }}>{label}</label>}
      <textarea {...props} style={{
        width: '100%', background: 'var(--bg3)', border: '1px solid var(--border2)',
        borderRadius: 8, padding: '9px 12px', color: 'var(--text)', fontSize: 13.5,
        outline: 'none', resize: 'vertical', minHeight: 80, ...props.style,
      }} />
    </div>
  );
}

// ── Select ───────────────────────────────────────────────────────────────────
export function Select({ label, children, ...props }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={{ display: 'block', fontSize: 12, color: 'var(--text2)', marginBottom: 5, fontWeight: 500 }}>{label}</label>}
      <select {...props} style={{
        width: '100%', background: 'var(--bg3)', border: '1px solid var(--border2)',
        borderRadius: 8, padding: '9px 12px', color: 'var(--text)', fontSize: 13.5,
        outline: 'none', ...props.style,
      }}>
        {children}
      </select>
    </div>
  );
}

// ── Card ─────────────────────────────────────────────────────────────────────
export function Card({ children, style }) {
  return (
    <div style={{
      background: 'var(--bg2)', border: '1px solid var(--border)',
      borderRadius: 12, padding: '18px', ...style,
    }}>
      {children}
    </div>
  );
}

// ── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, width = 460 }) {
  if (!open) return null;
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,.7)',
      zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'var(--bg2)', border: '1px solid var(--border2)',
        borderRadius: 16, width, maxWidth: '95vw', padding: 28, position: 'relative',
        maxHeight: '90vh', overflowY: 'auto',
      }}>
        {title && <h2 style={{ fontFamily: 'Syne', fontSize: 18, fontWeight: 800, marginBottom: 20 }}>{title}</h2>}
        <button onClick={onClose} style={{
          position: 'absolute', top: 16, right: 16,
          background: 'none', border: 'none', color: 'var(--text3)', fontSize: 20, cursor: 'pointer',
        }}><i className="ti ti-x" /></button>
        {children}
      </div>
    </div>
  );
}

// ── Toast ────────────────────────────────────────────────────────────────────
export function Toast({ message, onHide }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onHide, 2500);
    return () => clearTimeout(t);
  }, [message, onHide]);

  return (
    <div style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 300,
      background: 'var(--bg3)', border: '1px solid var(--border2)',
      borderRadius: 10, padding: '12px 16px', fontSize: 13,
      display: 'flex', alignItems: 'center', gap: 8,
      transform: message ? 'translateY(0)' : 'translateY(80px)',
      opacity: message ? 1 : 0, transition: 'all .3s',
    }}>
      <i className="ti ti-circle-check" style={{ color: 'var(--green)', fontSize: 16 }} />
      {message}
    </div>
  );
}

// ── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
      <div style={{
        width: 28, height: 28, border: '2px solid var(--border2)',
        borderTopColor: 'var(--accent2)', borderRadius: '50%',
        animation: 'spin 0.6s linear infinite',
      }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

export function useEffect(...args) { return React.useEffect(...args); }
