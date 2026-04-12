const express = require('express');
const { requireAuth, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

// Stub - to be implemented
router.get('/dashboard', requireAuth, authorize('admin'), (req, res) => {
  res.render('admin/dashboard', { title: 'Admin Dashboard', user: req.user });
});

// Placeholder for other routes
router.get('/users', (req, res) => res.send('Users Management'));
router.get('/finance', (req, res) => res.send('Finance Dashboard'));

module.exports = router;

