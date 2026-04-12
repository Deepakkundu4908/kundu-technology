const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: String,
  subject: {
    type: String,
    required: true
  },
  grade: String,
  fileType: {
    type: String,
    enum: ['pdf', 'video', 'audio', 'image', 'doc']
  },
  fileUrl: String,
  filePath: String,
  author: String,
  downloads: {
    type: Number,
    default: 0
  },
  ratings: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rating: Number
  }],
  averageRating: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

module.exports = mongoose.model('Resource', resourceSchema);

