const express = require('express');
const cors = require('cors');
const http = require('http');
const { WebSocketServer } = require('ws');
const { seed } = require('./models/db');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// ── WebSocket broadcast ──────────────────────────────────────────────────────
const clients = new Set();

wss.on('connection', (ws) => {
  clients.add(ws);
  ws.send(JSON.stringify({ type: 'CONNECTED', message: 'Welcome to Cluely real-time!' }));
  ws.on('close', () => clients.delete(ws));
  ws.on('error', () => clients.delete(ws));
});

function broadcast(payload) {
  const data = JSON.stringify(payload);
  clients.forEach(ws => {
    if (ws.readyState === 1) ws.send(data);
  });
}

app.set('broadcast', broadcast);

// ── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());

// ── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/tasks',    require('./routes/tasks'));
app.use('/api/users',    require('./routes/users'));

app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date() }));

// ── Boot ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 4000;

seed().then(() => {
  server.listen(PORT, () => {
    console.log(`\n🚀 Cluely API running on http://localhost:${PORT}`);
    console.log(`🔌 WebSocket server ready on ws://localhost:${PORT}`);
    console.log(`\nSeeded accounts (password: password123):`);
    console.log(`  alex@cluely.app    (admin)`);
    console.log(`  sara@cluely.app`);
    console.log(`  marcus@cluely.app`);
    console.log(`  julia@cluely.app`);
    console.log(`  david@cluely.app\n`);
  });
}).catch(console.error);
