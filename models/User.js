const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  phoneNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  userType: {
    type: String,
    enum: ['school', 'college'],
    required: true
  },
  grade: {
    type: String,
    required: function() {
      return this.userType === 'school';
    }
  },
  course: {
    type: String,
    required: function() {
      return this.userType === 'college';
    }
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  otp: {
    code: String,
    expires: Date
  },
  profile: {
    interests: [String],
    skills: [String],
    careerGoals: [String],
    subjects: [String]
  },
  gameResults: [{
    gameId: String,
    score: Number,
    answers: [String],
    timestamp: { type: Date, default: Date.now }
  }],
  questionAnswers: [{
    questionId: String,
    answer: String,
    timestamp: { type: Date, default: Date.now }
  }],
  recommendations: {
    careers: [String],
    courses: [String],
    colleges: [String],
    jobs: [String],
    lastUpdated: Date
  },
  isAdmin: {
    type: Boolean,
    default: false
  },
  lastLogin: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Generate OTP
userSchema.methods.generateOTP = function() {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  this.otp = {
    code: otp,
    expires: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
  };
  return otp;
};

// Verify OTP
userSchema.methods.verifyOTP = function(otp) {
  if (!this.otp || !this.otp.code || !this.otp.expires) {
    return false;
  }
  if (new Date() > this.otp.expires) {
    return false;
  }
  return this.otp.code === otp;
};

module.exports = mongoose.model('User', userSchema);

