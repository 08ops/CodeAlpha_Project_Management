import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';

const WS_URL = process.env.REACT_APP_WS_URL || 'ws://localhost:4000';
const WSCtx = createContext(null);

export function WSProvider({ children }) {
  const { token } = useAuth();
  const ws = useRef(null);
  const listeners = useRef([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!token) return;
    function connect() {
      ws.current = new WebSocket(WS_URL);
      ws.current.onopen = () => setConnected(true);
      ws.current.onclose = () => { setConnected(false); setTimeout(connect, 3000); };
      ws.current.onerror = () => ws.current.close();
      ws.current.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          listeners.current.forEach(fn => fn(msg));
        } catch {}
      };
    }
    connect();
    return () => { ws.current?.close(); };
  }, [token]);

  const subscribe = useCallback((fn) => {
    listeners.current.push(fn);
    return () => { listeners.current = listeners.current.filter(l => l !== fn); };
  }, []);

  return <WSCtx.Provider value={{ connected, subscribe }}>{children}</WSCtx.Provider>;
}

export const useWS = () => useContext(WSCtx);
