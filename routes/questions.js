const express = require('express');
const { authenticateToken } = require('./auth');
const Question = require('../models/Question');
const User = require('../models/User');

const router = express.Router();

// Get questions based on user type
router.get('/', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const questions = await Question.find({
      userType: { $in: [user.userType, 'both'] },
      isActive: true
    }).sort({ category: 1, createdAt: 1 });

    res.json({ questions });
  } catch (error) {
    console.error('Get questions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit question answers
router.post('/submit', authenticateToken, async (req, res) => {
  try {
    const { answers } = req.body;
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Save answers to user profile
    user.questionAnswers = answers.map(answer => ({
      questionId: answer.questionId,
      answer: answer.answer,
      timestamp: new Date()
    }));

    // Update user profile based on answers
    const interests = [];
    const skills = [];
    const careerGoals = [];

    for (const answer of answers) {
      const question = await Question.findById(answer.questionId);
      if (question) {
        if (question.category === 'interests') {
          interests.push(answer.answer);
        } else if (question.category === 'skills') {
          skills.push(answer.answer);
        } else if (question.category === 'career-goals') {
          careerGoals.push(answer.answer);
        }
      }
    }

    user.profile = {
      ...user.profile,
      interests: [...new Set([...user.profile.interests, ...interests])],
      skills: [...new Set([...user.profile.skills, ...skills])],
      careerGoals: [...new Set([...user.profile.careerGoals, ...careerGoals])]
    };

    await user.save();

    res.json({ message: 'Answers submitted successfully' });
  } catch (error) {
    console.error('Submit answers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get question by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.json({ question });
  } catch (error) {
    console.error('Get question error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

