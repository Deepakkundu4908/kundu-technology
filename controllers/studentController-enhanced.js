const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

// Enhanced Dashboard with stats and charts
exports.dashboard = async (req, res) => {
  const [enrollments, recommendations, stats] = await Promise.all([
    Enrollment.find({ user: req.user.id })
      .populate('course')
      .sort('-updatedAt'),
    Course.find({ 
      isPublished: true, 
      grade: req.user.grade,
      category: { $ne: null }
    }).limit(5),
    // Compute stats
    (async () => {
      const totalEnrollments = await Enrollment.countDocuments({ user: req.user.id });
      const completed = await Enrollment.countDocuments({ user: req.user.id, progress: { $gte: 80 } });
      const avgProgress = await Enrollment.aggregate([
        { $match: { user: req.user._id } },
        { $group: { _id: null, avg: { $avg: '$progress' } } }
      ]);
      const avgScore = await Enrollment.aggregate([
        { $match: { user: req.user._id } },
        { $group: { _id: null, avg: { $avg: { $avg: '$scores.overall' } } } }
      ]);
      return {
        totalEnrollments,
        completed,
        completionRate: totalEnrollments ? ((completed / totalEnrollments) * 100).toFixed(1) : 0,
        avgProgress: avgProgress[0]?.avg?.toFixed(1) || 0,
        avgScore: avgScore[0]?.avg?.toFixed(1) || 0
      };
    })()
  ]);

  // Chart data: progress over time (simplified)
  const chartData = enrollments.slice(0,6).map(e => ({
    course: e.course.title,
    progress: e.progress
  }));

  res.render('student/dashboard', { 
    title: 'Student Dashboard',
    enrollments,
    recommendations,
    stats,
    chartData,
    user: req.user 
  });
};

// ... rest of existing functions unchanged

// My courses
exports.myCourses = async (req, res) => {
  const courses = await Enrollment.find({ user: req.user.id })
    .populate('course')
    .populate('course.instructor', 'name');
  res.render('student/courses', { 
    title: 'My Courses',
    courses,
    user: req.user 
  });
};

// View enrolled course
exports.viewCourse = async (req, res) => {
  const enrollment = await Enrollment.findOne({ 
    user: req.user.id, 
    'course': req.params.courseId 
  }).populate('course');
  
  if (!enrollment) return res.status(404).json({ error: 'Not enrolled' });
  
  res.render('student/courseView', { 
    title: enrollment.course.title,
    course: enrollment.course,
    enrollment,
    user: req.user 
  });
};

// Enroll in course
exports.enrollCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const Course = require('../models/Course');
    const Enrollment = require('../models/Enrollment');
    
    const course = await Course.findById(courseId);
    if (!course || !course.isPublished) {
      req.flash('error', 'Course not found or not published');
      return res.redirect(`/courses?page=${req.query.page || 1}`);
    }

    // Check if already enrolled
    const existing = await Enrollment.findOne({ 
      user: req.user.id, 
      course: courseId 
    });
    if (existing) {
      req.flash('info', 'Already enrolled in this course');
      return res.redirect(`/courses?page=${req.query.page || 1}`);
    }

    // Create enrollment
    const enrollment = new Enrollment({ 
      user: req.user.id, 
      course: courseId 
    });
    await enrollment.save();

    // Add student to course
    course.students.push(req.user.id);
    await course.save();

    req.flash('success', `Successfully enrolled in "${course.title}"`);
    res.redirect(`/courses?page=${req.query.page || 1}`);
  } catch (err) {
    console.error(err);
    req.flash('error', 'Enrollment failed. Please try again.');
    res.redirect('/courses');
  }
};

module.exports = exports;

