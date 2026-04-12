const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacherController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/dashboard', authMiddleware.protect, teacherController.dashboard);
router.get('/courses', authMiddleware.protect, teacherController.myCourses);
router.get('/courses/create', authMiddleware.protect, teacherController.createCourseGet);
router.post('/courses', authMiddleware.protect, teacherController.createCoursePost);

module.exports = router;

