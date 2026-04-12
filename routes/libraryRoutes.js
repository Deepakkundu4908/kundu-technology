const express = require('express');
const router = express.Router();

const Resource = require('../models/Resource');

router.get('/', async (req, res) => {
  try {
    const resources = await Resource.find().limit(20).sort({ createdAt: -1 });
    res.render('library/index', {
      title: 'Digital Library',
      resources
    });
  } catch (err) {
    res.status(500).send('Error loading library');
  }
});
router.get('/resource/:id', (req, res) => res.send('Resource Detail'));
router.post('/download/:id', (req, res) => res.send('Download'));

module.exports = router;

