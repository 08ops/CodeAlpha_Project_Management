const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

// ── In-memory store (replace with a real DB in production) ──────────────────
const db = {
  users: [],
  projects: [],
  tasks: [],
  comments: [],
  members: [],   // { projectId, userId, role }
};

// ── Seed data ────────────────────────────────────────────────────────────────
async function seed() {
  const hash = await bcrypt.hash('password123', 10);

  const users = [
    { id: uuidv4(), name: 'Alex Kim',    email: 'alex@cluely.app',   password: hash, initials: 'AK', color: '#7b5ea7', role: 'admin',  createdAt: new Date() },
    { id: uuidv4(), name: 'Sara R.',     email: 'sara@cluely.app',   password: hash, initials: 'SR', color: '#14b8a6', role: 'member', createdAt: new Date() },
    { id: uuidv4(), name: 'Marcus T.',   email: 'marcus@cluely.app', password: hash, initials: 'MT', color: '#f59e0b', role: 'member', createdAt: new Date() },
    { id: uuidv4(), name: 'Julia L.',    email: 'julia@cluely.app',  password: hash, initials: 'JL', color: '#3b82f6', role: 'member', createdAt: new Date() },
    { id: uuidv4(), name: 'David P.',    email: 'david@cluely.app',  password: hash, initials: 'DP', color: '#ef4444', role: 'member', createdAt: new Date() },
  ];
  db.users.push(...users);

  const [alex, sara, marcus, julia, david] = users;

  const projects = [
    { id: uuidv4(), name: 'Redesign 2025',  description: 'Full product redesign with new design system and improved UX flows.', color: '#7b5ea7', ownerId: alex.id,   createdAt: new Date() },
    { id: uuidv4(), name: 'API v3',          description: 'REST API rewrite with GraphQL support and new auth layer.',              color: '#14b8a6', ownerId: alex.id,   createdAt: new Date() },
    { id: uuidv4(), name: 'Marketing Q3',   description: 'Q3 campaigns, social content, landing pages, paid acquisition.',        color: '#f59e0b', ownerId: julia.id,  createdAt: new Date() },
    { id: uuidv4(), name: 'Mobile App',     description: 'iOS and Android with React Native, push notifications, offline mode.',  color: '#ef4444', ownerId: david.id,  createdAt: new Date() },
    { id: uuidv4(), name: 'Data Pipeline',  description: 'ETL pipeline, dbt models, Snowflake integration, dashboard connectors.',color: '#22c55e', ownerId: sara.id,   createdAt: new Date() },
    { id: uuidv4(), name: 'Infrastructure', description: 'K8s migration, Terraform, multi-region deployment, monitoring.',        color: '#3b82f6', ownerId: marcus.id, createdAt: new Date() },
  ];
  db.projects.push(...projects);

  const [redesign, apiv3, marketing, mobile, pipeline, infra] = projects;

  // Members
  const memberPairs = [
    [redesign.id, alex.id], [redesign.id, sara.id],
    [apiv3.id,    alex.id], [apiv3.id,    marcus.id],
    [marketing.id,julia.id],[marketing.id,david.id],
    [mobile.id,   david.id],
    [pipeline.id, sara.id],
    [infra.id,    marcus.id],[infra.id,    alex.id],
  ];
  memberPairs.forEach(([projectId, userId]) =>
    db.members.push({ id: uuidv4(), projectId, userId, joinedAt: new Date() })
  );

  // Tasks
  const tasks = [
    // Redesign
    { id: uuidv4(), title: 'Dark mode implementation',   description: 'Add full dark/light mode toggle with CSS variables.', projectId: redesign.id, assigneeId: alex.id,   status: 'backlog',     priority: 'medium', dueDate: null,         createdAt: new Date(), updatedAt: new Date() },
    { id: uuidv4(), title: 'New onboarding flow',        description: 'Redesign the full onboarding experience for new users.', projectId: redesign.id, assigneeId: sara.id,   status: 'in_progress', priority: 'high',   dueDate: '2026-06-02', createdAt: new Date(), updatedAt: new Date() },
    { id: uuidv4(), title: 'Design system tokens',       description: 'Define and document all design tokens.', projectId: redesign.id, assigneeId: sara.id,   status: 'done',        priority: 'low',    dueDate: null,         createdAt: new Date(), updatedAt: new Date() },
    { id: uuidv4(), title: 'Component library audit',    description: 'Audit existing components and remove duplicates.', projectId: redesign.id, assigneeId: alex.id,   status: 'backlog',     priority: 'medium', dueDate: null,         createdAt: new Date(), updatedAt: new Date() },
    // API v3
    { id: uuidv4(), title: 'Rate limiting endpoints',    description: 'Add rate limiting to all public API endpoints.', projectId: apiv3.id,    assigneeId: marcus.id, status: 'backlog',     priority: 'high',   dueDate: null,         createdAt: new Date(), updatedAt: new Date() },
    { id: uuidv4(), title: 'Database migration v2',      description: 'Migrate schema to support new features.', projectId: apiv3.id,    assigneeId: marcus.id, status: 'in_progress', priority: 'high',   dueDate: '2026-05-28', createdAt: new Date(), updatedAt: new Date() },
    { id: uuidv4(), title: 'Fix auth token refresh bug', description: 'Handle edge case when refresh token is also expired.', projectId: apiv3.id,    assigneeId: alex.id,   status: 'in_progress', priority: 'high',   dueDate: null,         createdAt: new Date(), updatedAt: new Date() },
    { id: uuidv4(), title: 'API auth middleware',        description: 'Implement JWT-based middleware for protected routes with RBAC.', projectId: apiv3.id,    assigneeId: marcus.id, status: 'review',      priority: 'high',   dueDate: '2026-05-25', createdAt: new Date(), updatedAt: new Date() },
    { id: uuidv4(), title: 'Set up CI/CD pipeline',     description: 'GitHub Actions workflow for test, build, deploy.', projectId: apiv3.id,    assigneeId: alex.id,   status: 'done',        priority: 'medium', dueDate: null,         createdAt: new Date(), updatedAt: new Date() },
    { id: uuidv4(), title: 'Write API documentation',   description: 'OpenAPI 3.0 spec for all endpoints.', projectId: apiv3.id,    assigneeId: alex.id,   status: 'done',        priority: 'low',    dueDate: null,         createdAt: new Date(), updatedAt: new Date() },
    // Marketing
    { id: uuidv4(), title: 'Social media calendar',     description: 'Plan Q3 social content calendar.', projectId: marketing.id, assigneeId: julia.id,  status: 'in_progress', priority: 'medium', dueDate: null,         createdAt: new Date(), updatedAt: new Date() },
    { id: uuidv4(), title: 'Homepage hero copy',        description: 'Write compelling hero section copy for the new landing page.', projectId: marketing.id, assigneeId: julia.id,  status: 'review',      priority: 'medium', dueDate: null,         createdAt: new Date(), updatedAt: new Date() },
    { id: uuidv4(), title: 'Brand guideline doc',       description: 'Create comprehensive brand guidelines document.', projectId: marketing.id, assigneeId: david.id,  status: 'backlog',     priority: 'low',    dueDate: null,         createdAt: new Date(), updatedAt: new Date() },
  ];
  db.tasks.push(...tasks);

  // Comments
  const authTask = tasks.find(t => t.title === 'API auth middleware');
  db.comments.push(
    { id: uuidv4(), taskId: authTask.id, authorId: marcus.id, text: 'Implemented the JWT signing/verification. Working on the refresh token rotation now.', createdAt: new Date(Date.now() - 7200000) },
    { id: uuidv4(), taskId: authTask.id, authorId: alex.id,   text: 'Make sure to handle the edge case where the refresh token is also expired. We should redirect to login gracefully.', createdAt: new Date(Date.now() - 3600000) },
    { id: uuidv4(), taskId: authTask.id, authorId: marcus.id, text: 'Good call. Added that edge case + tests. Ready for review!', createdAt: new Date(Date.now() - 2700000) }
  );
}

module.exports = { db, seed };
