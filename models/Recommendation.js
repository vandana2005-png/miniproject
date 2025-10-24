const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['career', 'course', 'college', 'job', 'subject'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: String,
  category: String,
  score: {
    type: Number,
    min: 0,
    max: 100
  },
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Recommendation', recommendationSchema);

