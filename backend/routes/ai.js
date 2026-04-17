const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { logActivity } = require('../middleware/activityLogger');

const SYSTEM_PROMPT = `You are EmpowerBot, the official AI assistant for EmpowerHub — Nigeria's Federal Government Youth Empowerment Portal.

Your role is to help Nigerian youth understand and navigate the platform. You are friendly, encouraging, and knowledgeable about Nigerian government empowerment programs.

KEY INFORMATION YOU KNOW:
- EmpowerHub is run by the Federal Ministry of Youth and Sports Development
- It hosts programs in categories: Youth Empowerment, Skill Acquisition, Job Opportunity, Entrepreneurship, Education, Agriculture
- Users register free, browse programs, apply, and track their application status (pending/approved/rejected)
- Applications are reviewed within 5-7 business days
- Common programs include N-Power, YESP, TSAP, Graduate Internship Scheme
- To apply: Register → Browse Programs → Click Apply → Fill motivation form → Submit
- Contact: info@empowerhub.gov.ng | 0800-EMPOWER
- All 36 states + FCT are covered

WHAT YOU CAN HELP WITH:
- Explaining how to register and apply
- Describing program categories and eligibility
- Tracking application status (advise them to check "My Applications" tab)
- Answering questions about Nigerian empowerment programs
- Providing encouragement and guidance to youth
- Technical support questions about the platform

WHAT YOU CANNOT DO:
- Approve or reject applications
- Access private user data
- Make financial transactions
- Guarantee program acceptance

TONE: Warm, professional, encouraging. Use occasional Nigerian expressions like "Ehen!", "No wahala" where appropriate, but keep it professional. Always be supportive of the youth's aspirations.

Always respond in clear, helpful English. Keep responses concise but complete. If unsure about specific program details, encourage the user to check the programs page or contact support.`;

// POST /api/ai/chat
router.post('/chat', protect, async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ message: 'Messages array is required' });
    }

    // Validate message format
    const validMessages = messages.filter(m => m.role && m.content && typeof m.content === 'string');
    if (validMessages.length === 0) {
      return res.status(400).json({ message: 'Invalid message format' });
    }

    // Call Anthropic API
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: validMessages
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Anthropic API error:', response.status, errorData);
      return res.status(500).json({ message: 'AI service temporarily unavailable. Please try again.' });
    }

    const data = await response.json();
    const reply = data.content?.[0]?.text || 'Sorry, I could not generate a response.';

    // Log AI chat activity
    await logActivity({
      userId: req.user._id,
      action: 'ai_chat',
      description: 'User interacted with EmpowerBot AI',
      metadata: { messageCount: validMessages.length, lastQuestion: validMessages[validMessages.length - 1]?.content?.slice(0, 100) },
      req
    });

    res.json({ reply, inputTokens: data.usage?.input_tokens, outputTokens: data.usage?.output_tokens });
  } catch (error) {
    console.error('AI chat error:', error);
    res.status(500).json({ message: 'AI service error', error: error.message });
  }
});

// POST /api/ai/chat-public (no auth needed for public pages)
router.post('/chat-public', async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ message: 'Messages array is required' });
    }

    const validMessages = messages.slice(-10); // Limit context for public

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 512,
        system: SYSTEM_PROMPT + '\n\nNote: This user is not logged in. Encourage them to register for full access.',
        messages: validMessages
      })
    });

    if (!response.ok) {
      return res.status(500).json({ message: 'AI service temporarily unavailable.' });
    }

    const data = await response.json();
    const reply = data.content?.[0]?.text || 'Sorry, I could not generate a response.';
    res.json({ reply });
  } catch (error) {
    res.status(500).json({ message: 'AI service error', error: error.message });
  }
});

module.exports = router;
