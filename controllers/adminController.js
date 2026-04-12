const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Job = require('../models/Job');
const Application = require('../models/Application');

// Dashboard with real stats
exports.dashboard = async (req, res) => {
  try {
    const [userCounts, courseCount, enrollmentCount, jobCount, recentUsers, recentCourses, recentApps] = await Promise.all([
      // Users by role
      User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Course.countDocuments({ isPublished: true }),
      Enrollment.countDocuments(),
      Job.countDocuments({ status: 'active' }),
      User.find({ role: { $ne: 'admin' } }).sort('-createdAt').limit(5).select('name email role createdAt'),
      Course.find({ isPublished: true }).sort('-createdAt').limit(5).populate('instructor', 'name').select('title instructor createdAt'),
      Application.find().sort('-createdAt').limit(5).populate('user job', 'name title').select('user job createdAt')
    ]);

    // Total revenue preview (sum course prices * enrollments, simplified)
    const revenueData = await Enrollment.aggregate([
      { $lookup: { from: 'courses', localField: 'course', foreignField: '_id', as: 'course' } },
      { $group: { _id: null, total: { $sum: { $toDouble: { $arrayElemAt: ['$course.price', 0] } } } } }
    ]);
    const totalRevenue = revenueData[0]?.total || 0;

    const stats = {
      totalUsers: await User.countDocuments(),
      totalRevenue: totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 }),
      userCounts: Object.fromEntries(userCounts.map(c => [c._id, c.count])),
      courses: courseCount,
      enrollments: enrollmentCount,
      jobs: jobCount
    };

    res.render('admin/dashboard', {
      title: 'Admin Dashboard',
      stats,
      recentUsers,
      recentCourses,
      recentApps,
      user: req.user
    });
  } catch (err) {
    console.error(err);
    res.render('admin/dashboard', { title: 'Admin Dashboard', stats: {}, user: req.user });
  }
};

module.exports = exports;

