const router = require('express').Router();
const { db } = require('../models/db');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

// GET /api/users — list all users (for assigning tasks / inviting)
router.get('/', (req, res) => {
  const users = db.users.map(({ password, ...u }) => u);
  res.json({ users });
});

// GET /api/users/:id
router.get('/:id', (req, res) => {
  const user = db.users.find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { password, ...safe } = user;
  const taskCount = db.tasks.filter(t => t.assigneeId === user.id).length;
  const projectCount = db.members.filter(m => m.userId === user.id).length;
  res.json({ user: { ...safe, taskCount, projectCount } });
});

module.exports = router;
