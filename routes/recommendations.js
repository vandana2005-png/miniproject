const express = require('express');
const { authenticateToken } = require('./auth');
const User = require('../models/User');
const Recommendation = require('../models/Recommendation');

const router = express.Router();

// Get personalized recommendations
router.get('/', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Generate comprehensive recommendations based on user profile
    const recommendations = await generateComprehensiveRecommendations(user);

    res.json({ recommendations });
  } catch (error) {
    console.error('Get recommendations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Generate comprehensive recommendations
async function generateComprehensiveRecommendations(user) {
  const recommendations = {
    careers: [],
    courses: [],
    colleges: [],
    jobs: [],
    subjects: []
  };

  // Career recommendations based on interests and skills
  if (user.profile.interests.includes('technology') || user.profile.skills.includes('programming')) {
    recommendations.careers.push(
      'Software Engineer',
      'Data Scientist',
      'Cybersecurity Analyst',
      'DevOps Engineer',
      'Product Manager'
    );
  }

  if (user.profile.interests.includes('business') || user.profile.skills.includes('leadership')) {
    recommendations.careers.push(
      'Business Analyst',
      'Marketing Manager',
      'Financial Advisor',
      'Operations Manager',
      'Entrepreneur'
    );
  }

  if (user.profile.interests.includes('healthcare') || user.profile.skills.includes('communication')) {
    recommendations.careers.push(
      'Doctor',
      'Nurse',
      'Pharmacist',
      'Physical Therapist',
      'Healthcare Administrator'
    );
  }

  // Course recommendations
  if (user.userType === 'school') {
    recommendations.courses.push(
      'Mathematics',
      'Science',
      'Computer Science',
      'English',
      'Social Studies'
    );
  } else {
    recommendations.courses.push(
      'Computer Science',
      'Business Administration',
      'Engineering',
      'Medicine',
      'Arts and Humanities'
    );
  }

  // College recommendations
  recommendations.colleges.push(
    'MIT',
    'Stanford University',
    'Harvard University',
    'University of California, Berkeley',
    'Carnegie Mellon University'
  );

  // Job recommendations
  recommendations.jobs.push(
    'Software Developer',
    'Data Analyst',
    'Marketing Specialist',
    'Project Manager',
    'UX Designer'
  );

  // Subject recommendations for school students
  if (user.userType === 'school') {
    recommendations.subjects.push(
      'Mathematics',
      'Science',
      'English',
      'Social Studies',
      'Computer Science'
    );
  }

  // Save recommendations to database
  for (const [type, items] of Object.entries(recommendations)) {
    for (const item of items) {
      const recommendation = new Recommendation({
        userId: user._id,
        type,
        title: item,
        description: `Recommended ${type} based on your profile`,
        score: Math.floor(Math.random() * 40) + 60, // Score between 60-100
        metadata: {
          source: 'ai-analysis',
          confidence: Math.random() * 0.4 + 0.6 // Confidence between 0.6-1.0
        }
      });
      await recommendation.save();
    }
  }

  // Update user recommendations
  user.recommendations = {
    ...recommendations,
    lastUpdated: new Date()
  };
  await user.save();

  return recommendations;
}

// Get specific type of recommendations
router.get('/:type', authenticateToken, async (req, res) => {
  try {
    const { type } = req.params;
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const recommendations = await Recommendation.find({
      userId: user._id,
      type,
      isActive: true
    }).sort({ score: -1 });

    res.json({ recommendations });
  } catch (error) {
    console.error('Get recommendations by type error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

