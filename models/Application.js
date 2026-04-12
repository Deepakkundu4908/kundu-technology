const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  resumeUrl: String,
  coverLetter: String,
  status: {
    type: String,
    enum: ['applied', 'shortlisted', 'interview', 'hired', 'rejected'],
    default: 'applied'
  },
  notes: String
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);

