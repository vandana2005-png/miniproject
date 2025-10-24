const mongoose = require('mongoose');

const gameSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['skill-assessment', 'interest-exploration', 'personality-test', 'learning-style', 'career-exploration'],
    required: true
  },
  userType: {
    type: String,
    enum: ['school', 'college', 'both'],
    required: true
  },
  instructions: {
    type: String,
    required: true
  },
  questions: [{
    question: String,
    options: [String],
    correctAnswer: String,
    explanation: String
  }],
  scoring: {
    type: Map,
    of: String
  },
  duration: {
    type: Number, // in minutes
    default: 10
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

module.exports = mongoose.model('Game', gameSchema);

