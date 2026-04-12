const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: String,
  subject: String,
  grade: String,
  category: {
    type: String,
    enum: ['STEM', 'Arts', 'Exam Prep', 'Languages']
  },
  price: {
    type: Number,
    default: 0
  },
  duration: {
    type: Number
  },
  modules: [{
    title: String,
    lessons: [{
      title: String,
      videoUrl: String,
      duration: Number,
      resources: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Resource' }],
      isCompletedBy: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }]
    }]
  }],
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  students: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  thumbnail: String,
  isPublished: {
    type: Boolean,
    default: false
  },
  avgRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String
  }],
  completionThreshold: {
    type: Number,
    default: 80
  }
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
