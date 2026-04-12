const Course = require('../models/Course');

exports.listPublished = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 12;
    const skip = (page - 1) * limit;

const category = req.query.category;
  const filter = category ? { isPublished: true, category } : { isPublished: true };
  const courses = await Course.find(filter)
      .populate('instructor', 'name')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit);

const total = await Course.countDocuments(filter);

    res.render('home/courses', {
title: category ? `${category} Courses` : 'All Courses',  
      category: category,
      courses,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      user: req.user || null
    });
  } catch (err) {
    console.error(err);
    req.flash('error', 'Error loading courses');
    res.redirect('/');
  }
};

module.exports = exports;
