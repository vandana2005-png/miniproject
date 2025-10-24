const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['multiple-choice', 'rating', 'text', 'boolean'],
    required: true
  },
  options: [String],
  category: {
    type: String,
    enum: ['interests', 'skills', 'personality', 'career-goals', 'learning-style'],
    required: true
  },
  userType: {
    type: String,
    enum: ['school', 'college', 'both'],
    required: true
  },
  weight: {
    type: Number,
    default: 1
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

module.exports = mongoose.model('Question', questionSchema);

