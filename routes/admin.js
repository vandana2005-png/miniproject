const express = require('express');
const { authenticateToken } = require('./auth');
const User = require('../models/User');
const Question = require('../models/Question');
const Game = require('../models/Game');
const Recommendation = require('../models/Recommendation');

const router = express.Router();

// Middleware to check admin access
const checkAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user || !user.isAdmin) {
      return res.status(403).json({ message: 'Admin access required' });
    }
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Get admin dashboard statistics
router.get('/dashboard', authenticateToken, checkAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const schoolUsers = await User.countDocuments({ userType: 'school' });
    const collegeUsers = await User.countDocuments({ userType: 'college' });
    const verifiedUsers = await User.countDocuments({ isVerified: true });
    
    const totalQuestions = await Question.countDocuments();
    const totalGames = await Game.countDocuments();
    const totalRecommendations = await Recommendation.countDocuments();
    
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('name email userType createdAt');

    res.json({
      statistics: {
        totalUsers,
        schoolUsers,
        collegeUsers,
        verifiedUsers,
        totalQuestions,
        totalGames,
        totalRecommendations
      },
      recentUsers
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all users
router.get('/users', authenticateToken, checkAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, userType, search } = req.query;
    const query = {};
    
    if (userType) query.userType = userType;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-otp -password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user details
router.get('/users/:id', authenticateToken, checkAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-otp -password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user
router.put('/users/:id', authenticateToken, checkAdmin, async (req, res) => {
  try {
    const { name, email, userType, isVerified, isAdmin } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (userType) user.userType = userType;
    if (typeof isVerified === 'boolean') user.isVerified = isVerified;
    if (typeof isAdmin === 'boolean') user.isAdmin = isAdmin;

    await user.save();

    res.json({ message: 'User updated successfully', user });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete user
router.delete('/users/:id', authenticateToken, checkAdmin, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all questions
router.get('/questions', authenticateToken, checkAdmin, async (req, res) => {
  try {
    const questions = await Question.find().sort({ createdAt: -1 });
    res.json({ questions });
  } catch (error) {
    console.error('Get questions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create question
router.post('/questions', authenticateToken, checkAdmin, async (req, res) => {
  try {
    const { question, type, options, category, userType, weight } = req.body;
    
    const newQuestion = new Question({
      question,
      type,
      options,
      category,
      userType,
      weight
    });

    await newQuestion.save();
    res.json({ message: 'Question created successfully', question: newQuestion });
  } catch (error) {
    console.error('Create question error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update question
router.put('/questions/:id', authenticateToken, checkAdmin, async (req, res) => {
  try {
    const { question, type, options, category, userType, weight, isActive } = req.body;
    const questionDoc = await Question.findById(req.params.id);

    if (!questionDoc) {
      return res.status(404).json({ message: 'Question not found' });
    }

    if (question) questionDoc.question = question;
    if (type) questionDoc.type = type;
    if (options) questionDoc.options = options;
    if (category) questionDoc.category = category;
    if (userType) questionDoc.userType = userType;
    if (weight) questionDoc.weight = weight;
    if (typeof isActive === 'boolean') questionDoc.isActive = isActive;

    await questionDoc.save();
    res.json({ message: 'Question updated successfully', question: questionDoc });
  } catch (error) {
    console.error('Update question error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete question
router.delete('/questions/:id', authenticateToken, checkAdmin, async (req, res) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    console.error('Delete question error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all games
router.get('/games', authenticateToken, checkAdmin, async (req, res) => {
  try {
    const games = await Game.find().sort({ createdAt: -1 });
    res.json({ games });
  } catch (error) {
    console.error('Get games error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create game
router.post('/games', authenticateToken, checkAdmin, async (req, res) => {
  try {
    const { name, description, type, userType, instructions, questions, scoring, duration } = req.body;
    
    const newGame = new Game({
      name,
      description,
      type,
      userType,
      instructions,
      questions,
      scoring,
      duration
    });

    await newGame.save();
    res.json({ message: 'Game created successfully', game: newGame });
  } catch (error) {
    console.error('Create game error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get analytics
router.get('/analytics', authenticateToken, checkAdmin, async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const userRegistrations = await User.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    const userTypes = await User.aggregate([
      { $group: { _id: '$userType', count: { $sum: 1 } } }
    ]);

    const gameResults = await User.aggregate([
      { $unwind: '$gameResults' },
      { $match: { 'gameResults.timestamp': { $gte: startDate } } },
      { $group: { _id: '$gameResults.gameId', avgScore: { $avg: '$gameResults.score' }, count: { $sum: 1 } } }
    ]);

    res.json({
      userRegistrations,
      userTypes,
      gameResults
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

