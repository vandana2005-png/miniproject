const express = require('express');
const { authenticateToken } = require('./auth');
const axios = require('axios');

const router = express.Router();

// Chat with AI bot
router.post('/message', authenticateToken, async (req, res) => {
  try {
    const { message, context } = req.body;
    
    // Simple AI response logic (you can integrate with OpenAI or other AI services)
    const aiResponse = await generateAIResponse(message, context);
    
    res.json({
      message: aiResponse,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Generate AI response
async function generateAIResponse(message, context) {
  try {
    // If OpenAI API key is available, use it
    if (process.env.OPENAI_API_KEY) {
      const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful career guidance assistant. Provide helpful and accurate information about careers, education, and professional development.'
          },
          {
            role: 'user',
            content: message
          }
        ],
        max_tokens: 500,
        temperature: 0.7
      }, {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });

      return response.data.choices[0].message.content;
    } else {
      // Fallback to simple rule-based responses
      return generateFallbackResponse(message, context);
    }
  } catch (error) {
    console.error('AI response error:', error);
    return generateFallbackResponse(message, context);
  }
}

// Fallback response generator
function generateFallbackResponse(message, context) {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('career') || lowerMessage.includes('job')) {
    return "I'd be happy to help you explore career options! Based on your interests and skills, I can suggest various career paths. What specific field are you interested in?";
  }
  
  if (lowerMessage.includes('course') || lowerMessage.includes('study')) {
    return "Great question about courses! I can recommend courses based on your interests and career goals. What subjects or fields are you most interested in?";
  }
  
  if (lowerMessage.includes('college') || lowerMessage.includes('university')) {
    return "I can help you find colleges and universities that match your interests and career goals. What type of programs are you looking for?";
  }
  
  if (lowerMessage.includes('skill') || lowerMessage.includes('learn')) {
    return "Developing skills is crucial for career success! I can suggest skills to learn based on your interests. What areas would you like to improve in?";
  }
  
  if (lowerMessage.includes('help') || lowerMessage.includes('guidance')) {
    return "I'm here to help you with career guidance, course recommendations, and educational advice. What specific help do you need?";
  }
  
  return "I'm here to help you with career guidance and educational advice. Feel free to ask me about careers, courses, colleges, or any other questions you have!";
}

module.exports = router;

