const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const { db } = require('../models/db');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

// GET /api/tasks?projectId=&assigneeId=&status=
router.get('/', (req, res) => {
  let tasks = db.tasks;
  if (req.query.projectId) tasks = tasks.filter(t => t.projectId === req.query.projectId);
  if (req.query.assigneeId) tasks = tasks.filter(t => t.assigneeId === req.query.assigneeId);
  if (req.query.status) tasks = tasks.filter(t => t.status === req.query.status);
  if (req.query.mine === 'true') tasks = tasks.filter(t => t.assigneeId === req.user.id);
  res.json({ tasks: tasks.map(enrichTask) });
});

// GET /api/tasks/:id
router.get('/:id', (req, res) => {
  const task = db.tasks.find(t => t.id === req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json({ task: enrichTask(task) });
});

// POST /api/tasks
router.post('/', (req, res) => {
  const { title, description, projectId, assigneeId, status, priority, dueDate } = req.body;
  if (!title || !projectId) return res.status(400).json({ error: 'title and projectId are required' });

  const task = {
    id: uuidv4(), title, description: description || '',
    projectId, assigneeId: assigneeId || null,
    status: status || 'backlog',
    priority: priority || 'medium',
    dueDate: dueDate || null,
    createdBy: req.user.id,
    createdAt: new Date(), updatedAt: new Date()
  };
  db.tasks.push(task);

  const enriched = enrichTask(task);
  req.app.get('broadcast')({ type: 'TASK_CREATED', task: enriched });
  res.status(201).json({ task: enriched });
});

// PATCH /api/tasks/:id
router.patch('/:id', (req, res) => {
  const task = db.tasks.find(t => t.id === req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  const fields = ['title', 'description', 'status', 'priority', 'assigneeId', 'dueDate'];
  fields.forEach(f => { if (req.body[f] !== undefined) task[f] = req.body[f]; });
  task.updatedAt = new Date();

  const enriched = enrichTask(task);
  req.app.get('broadcast')({ type: 'TASK_UPDATED', task: enriched });
  res.json({ task: enriched });
});

// DELETE /api/tasks/:id
router.delete('/:id', (req, res) => {
  const idx = db.tasks.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Task not found' });
  db.tasks.splice(idx, 1);
  db.comments = db.comments.filter(c => c.taskId !== req.params.id);
  req.app.get('broadcast')({ type: 'TASK_DELETED', taskId: req.params.id });
  res.json({ success: true });
});

// GET /api/tasks/:id/comments
router.get('/:id/comments', (req, res) => {
  const comments = db.comments
    .filter(c => c.taskId === req.params.id)
    .map(enrichComment)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  res.json({ comments });
});

// POST /api/tasks/:id/comments
router.post('/:id/comments', (req, res) => {
  const { text } = req.body;
  if (!text || !text.trim()) return res.status(400).json({ error: 'text is required' });
  const task = db.tasks.find(t => t.id === req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  const comment = { id: uuidv4(), taskId: req.params.id, authorId: req.user.id, text: text.trim(), createdAt: new Date() };
  db.comments.push(comment);

  const enriched = enrichComment(comment);
  req.app.get('broadcast')({ type: 'COMMENT_ADDED', comment: enriched, taskId: req.params.id });
  res.status(201).json({ comment: enriched });
});

// DELETE /api/tasks/:taskId/comments/:commentId
router.delete('/:taskId/comments/:commentId', (req, res) => {
  const idx = db.comments.findIndex(c => c.id === req.params.commentId && c.authorId === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'Comment not found or not yours' });
  db.comments.splice(idx, 1);
  res.json({ success: true });
});

function enrichTask(task) {
  const assignee = task.assigneeId ? db.users.find(u => u.id === task.assigneeId) : null;
  const project = db.projects.find(p => p.id === task.projectId);
  const commentCount = db.comments.filter(c => c.taskId === task.id).length;
  return {
    ...task,
    assignee: assignee ? (({ password, ...u }) => u)(assignee) : null,
    project: project ? { id: project.id, name: project.name, color: project.color } : null,
    commentCount,
  };
}

function enrichComment(comment) {
  const author = db.users.find(u => u.id === comment.authorId);
  return { ...comment, author: author ? (({ password, ...u }) => u)(author) : null };
}

module.exports = router;
