const express = require('express');
const router = express.Router();

router.get('/dashboard', (req, res) => res.send('<h1>Parent Dashboard - Coming Soon</h1>'));
router.get('/reports', (req, res) => res.send('Child Reports'));

module.exports = router;

