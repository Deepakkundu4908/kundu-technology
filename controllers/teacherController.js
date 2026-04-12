const Course = require('../models/Course');
const { body } = require('express-validator');
const multer = require('multer');
const path = require('path');

// Multer
const storage = multer.diskStorage({
  destination: './public/uploads/courses/',
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// Dashboard with stats
exports.dashboard = async (req, res) => {
  const Course = require('../models/Course');
  const Enrollment = require('../models/Enrollment');
  
  const [courses, totalEnrollments, revenueData, recentStudents] = await Promise.all([
    Course.countDocuments({ instructor: req.user.id }),
    Enrollment.aggregate([ 
      { $lookup: { from: 'courses', localField: 'course', foreignField: '_id', as: 'course' }},
      { $match: { 'course.instructor': req.user.id }},
      { $count: 'enrollments' }
    ])
  ]);

  const revenue = revenueData[0]?.total || 0;
  const studentsPreview = await User.find({ role: 'student' }).limit(10).select('name email');

  const enhancedStats = {
    courses,
    enrollments: totalEnrollments[0]?.enrollments || 0,
    revenue: revenue.toLocaleString('en-IN'),
    recentStudents: studentsPreview
  };
  
  res.render('teacher/dashboard', { 
    title: 'Teacher Dashboard',
    stats: enhancedStats,
    user: req.user 
  });
};

// Create course GET
exports.createCourseGet = (req, res) => res.render('teacher/createCourse', { title: 'Create Course', course: {}, user: req.user });

// Create course POST
exports.createCoursePost = [
  upload.single('thumbnail'),
  [
    body('title').trim().notEmpty().withMessage('Title required'),
    body('description').trim().notEmpty().withMessage('Description required'),
    body('category').isIn(['STEM', 'Arts', 'Exam Prep', 'Languages']).withMessage('Invalid category'),
    body('price').isNumeric().optional()
  ],
  async (req, res) => {
    // Validation logic here
    const course = new Course({
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
      grade: req.body.grade,
      subject: req.body.subject,
      price: parseFloat(req.body.price) || 0,
      duration: parseInt(req.body.duration) || 0,
      instructor: req.user._id,
      thumbnail: req.file ? `/uploads/courses/${req.file.filename}` : null
    });
    await course.save();
    req.flash('success', 'Course created successfully');
    res.redirect('/teacher/courses');
  }
];

// List teacher's courses
exports.myCourses = async (req, res) => {
  const courses = await Course.find({ instructor: req.user._id })
    .populate('students', 'name email')
    .sort('-createdAt');
  res.render('teacher/manageCourses', { 
    title: 'My Courses',
    courses,
    user: req.user 
  });
};

// Add module to course
exports.addModule = async (req, res) => {
  const { courseId } = req.params;
  const { title } = req.body;
  const course = await Course.findById(courseId);
  if (course.instructor.toString() !== req.user.id) return res.status(403).json({ error: 'Unauthorized' });
  
  course.modules.push({ title });
  await course.save();
  res.json({ success: true });
};

module.exports = exports;

