const User = require('../models/User');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

// Dashboard - parent's child progress (simplified: user's own data or all students)
exports.dashboard = async (req, res) => {
  try {
    const [childUsers, enrollments, courses, reportsCount] = await Promise.all([
      // Assume parent sees all students or linked; here show recent students
      User.find({ role: 'student' }).sort('-createdAt').limit(5).select('name grade email'),
      Enrollment.find({}).populate('course user', 'title name grade').sort('-updatedAt').limit(10),
      Course.countDocuments({ isPublished: true }),
      // Simple report count from completed enrollments
      Enrollment.countDocuments({ progress: { $gte: 80 }, completedAt: { $exists: true } })
    ]);

    // Progress average across child's enrollments (use recent enrollments)
    const progressData = enrollments.map(e => e.progress).filter(p => p);
    const avgProgress = progressData.length ? (progressData.reduce((a,b)=>a+b)/progressData.length).toFixed(1) : 0;

    const stats = {
      avgProgress,
      reports: reportsCount,
      courses,
      enrollments: enrollments.length,
      children: childUsers.length
    };

    res.render('parent/dashboard', {
      title: 'Parent Dashboard',
      stats,
      childUsers,
      enrollments,
      user: req.user
    });
  } catch (err) {
    console.error(err);
    res.render('parent/dashboard', { title: 'Parent Dashboard', stats: {}, user: req.user });
  }
};

module.exports = exports;

