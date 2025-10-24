const express = require('express');
const { authenticateToken } = require('./auth');
const Game = require('../models/Game');
const User = require('../models/User');

const router = express.Router();

// Get games based on user type
router.get('/', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const games = await Game.find({
      userType: { $in: [user.userType, 'both'] },
      isActive: true
    }).sort({ createdAt: 1 });

    res.json({ games });
  } catch (error) {
    console.error('Get games error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get game by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const game = await Game.findById(req.params.id);
    if (!game) {
      return res.status(404).json({ message: 'Game not found' });
    }

    res.json({ game });
  } catch (error) {
    console.error('Get game error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit game results
router.post('/:id/submit', authenticateToken, async (req, res) => {
  try {
    const { answers, score } = req.body;
    const gameId = req.params.id;
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const game = await Game.findById(gameId);
    if (!game) {
      return res.status(404).json({ message: 'Game not found' });
    }

    // Save game results
    user.gameResults.push({
      gameId,
      score,
      answers,
      timestamp: new Date()
    });

    await user.save();

    // Generate recommendations based on game results
    await generateGameRecommendations(user, game, score, answers);

    res.json({ 
      message: 'Game results submitted successfully',
      score,
      recommendations: user.recommendations
    });
  } catch (error) {
    console.error('Submit game results error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Generate recommendations based on game results
async function generateGameRecommendations(user, game, score, answers) {
  try {
    let recommendations = [];

    switch (game.type) {
      case 'skill-assessment':
        if (score >= 80) {
          recommendations = [
            'Software Engineering',
            'Data Science',
            'Machine Learning',
            'Cybersecurity'
          ];
        } else if (score >= 60) {
          recommendations = [
            'Web Development',
            'Digital Marketing',
            'Graphic Design',
            'Project Management'
          ];
        } else {
          recommendations = [
            'Customer Service',
            'Administrative Support',
            'Sales',
            'Retail Management'
          ];
        }
        break;

      case 'interest-exploration':
        const interests = answers.filter(answer => answer.includes('interest'));
        if (interests.includes('technology')) {
          recommendations = [
            'Computer Science',
            'Information Technology',
            'Software Engineering',
            'Cybersecurity'
          ];
        } else if (interests.includes('business')) {
          recommendations = [
            'Business Administration',
            'Marketing',
            'Finance',
            'Entrepreneurship'
          ];
        } else if (interests.includes('healthcare')) {
          recommendations = [
            'Medicine',
            'Nursing',
            'Pharmacy',
            'Public Health'
          ];
        }
        break;

      case 'personality-test':
        if (score >= 70) {
          recommendations = [
            'Leadership Roles',
            'Management Positions',
            'Entrepreneurship',
            'Consulting'
          ];
        } else {
          recommendations = [
            'Technical Roles',
            'Research Positions',
            'Creative Fields',
            'Support Roles'
          ];
        }
        break;

      case 'learning-style':
        if (answers.includes('visual')) {
          recommendations = [
            'Graphic Design',
            'Architecture',
            'Data Visualization',
            'User Experience Design'
          ];
        } else if (answers.includes('auditory')) {
          recommendations = [
            'Music Production',
            'Podcasting',
            'Teaching',
            'Public Speaking'
          ];
        } else if (answers.includes('kinesthetic')) {
          recommendations = [
            'Physical Therapy',
            'Engineering',
            'Sports Science',
            'Hands-on Trades'
          ];
        }
        break;

      case 'career-exploration':
        recommendations = [
          'Software Developer',
          'Data Analyst',
          'Marketing Manager',
          'Project Manager',
          'UX Designer',
          'Business Analyst'
        ];
        break;
    }

    // Update user recommendations
    user.recommendations = {
      careers: recommendations,
      lastUpdated: new Date()
    };

    await user.save();
  } catch (error) {
    console.error('Generate recommendations error:', error);
  }
}

module.exports = router;

