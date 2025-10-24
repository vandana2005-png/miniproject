const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const twilio = require('twilio');

const router = express.Router();

// In-memory OTP store for numbers without user docs (e.g., during signup before user creation)
// Map<phoneNumber, { code: string, expires: Date }>
const otpStore = new Map();

// Helper: get Twilio client only if credentials exist
function getTwilioClient() {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  if (!sid || !token) return null;
  try {
    return twilio(sid, token);
  } catch (_) {
    return null;
  }
}

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// Send OTP
router.post('/send-otp', [
  body('phoneNumber').isMobilePhone().withMessage('Invalid phone number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { phoneNumber } = req.body;
    const user = await User.findOne({ phoneNumber });

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    if (user) {
      user.otp = {
        code: otp,
        expires: new Date(Date.now() + 10 * 60 * 1000)
      };
      await user.save();
    } else {
      // Temporarily store OTP for signup flow (user not yet created)
      otpStore.set(phoneNumber, {
        code: otp,
        expires: new Date(Date.now() + 10 * 60 * 1000)
      });
    }

    // Send OTP via Twilio if configured; otherwise log to console for development
    const twilioClient = getTwilioClient();
    if (twilioClient && process.env.TWILIO_PHONE_NUMBER) {
      try {
        await twilioClient.messages.create({
          body: `Your OTP for Career Guidance App is: ${otp}. Valid for 10 minutes.`,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: phoneNumber
        });
        return res.json({ message: 'OTP sent successfully' });
      } catch (twilioError) {
        console.error('Twilio error:', twilioError);
        // Fall through to dev logging
      }
    }

    // Dev fallback: log OTP to server console (only when Twilio not configured or failed)
    console.log(`[DEV] OTP for ${phoneNumber}: ${otp} (valid 10m)`);
    return res.json({ message: 'OTP generated (dev mode). Check server logs.' });
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Verify OTP and login/signup
router.post('/verify-otp', [
  body('phoneNumber').isMobilePhone().withMessage('Invalid phone number'),
  body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
  body('name').optional().isLength({ min: 2 }).withMessage('Name must be at least 2 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { phoneNumber, otp, name } = req.body;
    
    let user = await User.findOne({ phoneNumber });
    
    if (!user) {
      if (!name) {
        return res.status(400).json({ message: 'Name is required for new users' });
      }
      user = new User({ phoneNumber, name, userType: 'school' });
    }

    // Verify OTP
    let isValidOtp = false;
    if (user && user.otp && user.otp.code === otp && new Date() <= user.otp.expires) {
      isValidOtp = true;
    } else {
      // Allow validation against in-memory store (when user didn't exist at send time)
      const entry = otpStore.get(phoneNumber);
      if (entry && entry.code === otp && new Date() <= entry.expires) {
        isValidOtp = true;
        // consume the OTP
        otpStore.delete(phoneNumber);
      }
    }
    if (!isValidOtp) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Clear OTP and mark as verified
    if (user) {
      user.otp = undefined;
    }
    user.isVerified = true;
    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        phoneNumber: user.phoneNumber,
        userType: user.userType,
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user type (school/college)
router.post('/update-user-type', async (req, res) => {
  try {
    const { userType, grade, course } = req.body;
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.userType = userType;
    if (userType === 'school') {
      user.grade = grade;
    } else {
      user.course = course;
    }

    await user.save();

    res.json({
      message: 'User type updated successfully',
      user: {
        id: user._id,
        name: user.name,
        userType: user.userType,
        grade: user.grade,
        course: user.course
      }
    });
  } catch (error) {
    console.error('Update user type error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

module.exports = { router, authenticateToken };

