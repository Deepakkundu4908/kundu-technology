const express = require('express');
const homeController = require('../controllers/homeController');
const courseController = require('../controllers/courseController');

const router = express.Router();

router.get('/', homeController.index);
router.get('/courses', courseController.listPublished);

module.exports = router;

