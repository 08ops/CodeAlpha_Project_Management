const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const { db } = require('../models/db');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

// GET /api/projects
router.get('/', (req, res) => {
  const myProjectIds = db.members
    .filter(m => m.userId === req.user.id)
    .map(m => m.projectId);
  const ownedIds = db.projects.filter(p => p.ownerId === req.user.id).map(p => p.id);
  const ids = [...new Set([...myProjectIds, ...ownedIds])];

  const projects = db.projects
    .filter(p => ids.includes(p.id))
    .map(p => enrichProject(p));

  res.json({ projects });
});

// GET /api/projects/:id
router.get('/:id', (req, res) => {
  const project = db.projects.find(p => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  res.json({ project: enrichProject(project) });
});

// POST /api/projects
router.post('/', (req, res) => {
  const { name, description, color, memberEmails } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });

  const project = {
    id: uuidv4(), name, description: description || '',
    color: color || '#7b5ea7', ownerId: req.user.id, createdAt: new Date()
  };
  db.projects.push(project);
  db.members.push({ id: uuidv4(), projectId: project.id, userId: req.user.id, joinedAt: new Date() });

  if (Array.isArray(memberEmails)) {
    memberEmails.forEach(email => {
      const user = db.users.find(u => u.email === email.trim());
      if (user && user.id !== req.user.id) {
        db.members.push({ id: uuidv4(), projectId: project.id, userId: user.id, joinedAt: new Date() });
      }
    });
  }

  req.app.get('broadcast')({ type: 'PROJECT_CREATED', project: enrichProject(project) });
  res.status(201).json({ project: enrichProject(project) });
});

// PATCH /api/projects/:id
router.patch('/:id', (req, res) => {
  const project = db.projects.find(p => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  if (project.ownerId !== req.user.id)
    return res.status(403).json({ error: 'Only the project owner can update it' });

  const { name, description, color } = req.body;
  if (name) project.name = name;
  if (description !== undefined) project.description = description;
  if (color) project.color = color;

  res.json({ project: enrichProject(project) });
});

// DELETE /api/projects/:id
router.delete('/:id', (req, res) => {
  const idx = db.projects.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Project not found' });
  if (db.projects[idx].ownerId !== req.user.id)
    return res.status(403).json({ error: 'Only the owner can delete this project' });

  db.projects.splice(idx, 1);
  db.members = db.members.filter(m => m.projectId !== req.params.id);
  db.tasks = db.tasks.filter(t => t.projectId !== req.params.id);
  res.json({ success: true });
});

// GET /api/projects/:id/members
router.get('/:id/members', (req, res) => {
  const memberIds = db.members.filter(m => m.projectId === req.params.id).map(m => m.userId);
  const members = db.users.filter(u => memberIds.includes(u.id)).map(({ password, ...u }) => u);
  res.json({ members });
});

// POST /api/projects/:id/members
router.post('/:id/members', (req, res) => {
  const { email } = req.body;
  const user = db.users.find(u => u.email === email);
  if (!user) return res.status(404).json({ error: 'User not found' });
  if (db.members.find(m => m.projectId === req.params.id && m.userId === user.id))
    return res.status(409).json({ error: 'Already a member' });

  db.members.push({ id: uuidv4(), projectId: req.params.id, userId: user.id, joinedAt: new Date() });
  const { password: _, ...safe } = user;
  req.app.get('broadcast')({ type: 'MEMBER_ADDED', projectId: req.params.id, user: safe });
  res.status(201).json({ user: safe });
});

function enrichProject(project) {
  const tasks = db.tasks.filter(t => t.projectId === project.id);
  const done = tasks.filter(t => t.status === 'done').length;
  const memberIds = db.members.filter(m => m.projectId === project.id).map(m => m.userId);
  const members = db.users.filter(u => memberIds.includes(u.id)).map(({ password, ...u }) => u);
  return { ...project, taskCount: tasks.length, doneCount: done, members };
}

module.exports = router;
