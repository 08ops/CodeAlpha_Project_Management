# Cluely — Collaborative Project Management

A full-stack project management app inspired by Trello/Asana.

## Features
- **Auth** — JWT login/register, persistent sessions
- **Projects** — Create, manage, invite members, track progress
- **Board** — Kanban board (Backlog → In Progress → Review → Done)
- **Tasks** — Create, assign, set priority/due date, move between columns
- **Comments** — Thread discussions on any task
- **Team** — View all workspace members and their stats
- **Real-time** — WebSocket broadcasts task/project/comment updates to all connected clients
- **Notifications** — Live bell with unread count

---

## Quick Start

### 1. Backend

```bash
cd backend
npm install
npm run dev
```

Server starts at **http://localhost:4000**
WebSocket at **ws://localhost:4000**

**Seeded demo accounts** (password: `password123`):
| Email | Role |
|---|---|
| alex@cluely.app | admin |
| sara@cluely.app | member |
| marcus@cluely.app | member |
| julia@cluely.app | member |
| david@cluely.app | member |

### 2. Frontend

```bash
cd frontend
npm install
npm start
```

App opens at **http://localhost:3000**

---

## API Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET  | `/api/auth/me` | Get current user |

### Projects
| Method | Endpoint | Description |
|---|---|---|
| GET    | `/api/projects` | List my projects |
| POST   | `/api/projects` | Create project |
| PATCH  | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |
| GET    | `/api/projects/:id/members` | List members |
| POST   | `/api/projects/:id/members` | Add member by email |

### Tasks
| Method | Endpoint | Description |
|---|---|---|
| GET    | `/api/tasks` | List tasks (query: projectId, assigneeId, status, mine=true) |
| POST   | `/api/tasks` | Create task |
| PATCH  | `/api/tasks/:id` | Update task (status, priority, assignee, etc.) |
| DELETE | `/api/tasks/:id` | Delete task |
| GET    | `/api/tasks/:id/comments` | Get comments |
| POST   | `/api/tasks/:id/comments` | Add comment |
| DELETE | `/api/tasks/:taskId/comments/:commentId` | Delete comment |

### Users
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users` | List all users |
| GET | `/api/users/:id` | Get user with stats |

---

## WebSocket Events

Connect to `ws://localhost:4000` to receive real-time events:

```json
{ "type": "TASK_CREATED",    "task": { ... } }
{ "type": "TASK_UPDATED",    "task": { ... } }
{ "type": "TASK_DELETED",    "taskId": "..." }
{ "type": "COMMENT_ADDED",   "comment": { ... }, "taskId": "..." }
{ "type": "PROJECT_CREATED", "project": { ... } }
{ "type": "MEMBER_ADDED",    "projectId": "...", "user": { ... } }
```

---

## Project Structure

```
cluely/
├── backend/
│   ├── src/
│   │   ├── index.js          # Express + WebSocket server
│   │   ├── models/db.js      # In-memory store + seed data
│   │   ├── middleware/auth.js # JWT auth middleware
│   │   └── routes/
│   │       ├── auth.js
│   │       ├── projects.js
│   │       ├── tasks.js
│   │       └── users.js
│   └── package.json
└── frontend/
    ├── public/index.html
    └── src/
        ├── App.jsx           # Root + routing + notifications
        ├── index.js
        ├── index.css
        ├── context/
        │   ├── AuthContext.jsx
        │   └── WSContext.jsx
        ├── components/
        │   ├── Layout.jsx    # Sidebar + topbar
        │   └── UI.jsx        # Shared components
        └── pages/
            ├── AuthPage.jsx
            ├── Dashboard.jsx
            ├── Board.jsx     # Kanban + task detail panel
            ├── Projects.jsx
            ├── Team.jsx
            └── MyTasks.jsx
```

## Production Notes
- Replace the in-memory `db.js` with PostgreSQL or MongoDB
- Set `JWT_SECRET` environment variable to a strong random value
- Configure `REACT_APP_API_URL` and `REACT_APP_WS_URL` in frontend `.env`
- Add HTTPS/WSS for production deployment
