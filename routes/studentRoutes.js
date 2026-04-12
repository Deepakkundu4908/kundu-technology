const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/dashboard', requireAuth, studentController.dashboard);
router.get('/courses', requireAuth, studentController.myCourses);
router.post('/enroll/:courseId', studentController.enrollCourse);

module.exports = router;

