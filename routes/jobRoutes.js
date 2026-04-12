const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const { requireAuth } = require('../middleware/authMiddleware');

// Job listings
router.get('/', jobController.getJobs);

// Apply to job
router.post('/apply/:id', requireAuth, jobController.applyJob);

// Seed jobs (admin/dev)
router.get('/seed', requireAuth, jobController.seedJobs);

// Job profile/detail
router.get('/profile/:id', requireAuth, (req, res) => {
  res.render('jobs/profile', { title: 'Job Detail' });
});

module.exports = router;
