import { Router } from 'express';
import ConversationSession from '../models/ConversationSession.js';
import { requireAuth } from '../middleware/auth.js';
import { recordActivity } from '../utils/gamification.js';

const router = Router();

// List user's conversation sessions
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const sessions = await ConversationSession.find({ user: req.user._id })
      .populate('partnerProfile', 'displayName handle tagline avatarPalette conversationStyle')
      .populate('vibeScore')
      .populate('activeQuestions')
      .sort({ updatedAt: -1 })
      .limit(15)
      .lean();
    res.json({ sessions });
  } catch (err) {
    next(err);
  }
});

// Start a new conversation session with a partner profile
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { partnerProfileId, vibeScoreId, initialVibe = 65, questionIds = [] } = req.body;
    if (!partnerProfileId) {
      return res.status(400).json({ error: 'partnerProfileId is required.' });
    }

    const session = await ConversationSession.create({
      user: req.user._id,
      partnerProfile: partnerProfileId,
      vibeScore: vibeScoreId || undefined,
      liveVibeMeter: Math.min(100, Math.max(0, Number(initialVibe) || 65)),
      activeQuestions: questionIds,
      feedbackHistory: [
        {
          label: 'Conversation Started',
          delta: 0,
          resultingVibe: Math.min(100, Math.max(0, Number(initialVibe) || 65)),
        },
      ],
    });

    const populated = await ConversationSession.findById(session._id)
      .populate('partnerProfile', 'displayName handle tagline avatarPalette conversationStyle')
      .populate('activeQuestions');

    const reward = await recordActivity(req.user._id, 'conversationsStarted', 1, 30);

    res.status(201).json({ session: populated, reward });
  } catch (err) {
    next(err);
  }
});

// Update LIVE VIBE METER via explicit user feedback (no passive/mic monitoring)
router.post('/:id/feedback', requireAuth, async (req, res, next) => {
  try {
    const { label, delta } = req.body;
    const session = await ConversationSession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ error: 'Session not found.' });

    const numericDelta = Math.max(-25, Math.min(25, Number(delta) || 0));
    const nextVibe = Math.min(100, Math.max(0, session.liveVibeMeter + numericDelta));

    session.liveVibeMeter = nextVibe;
    session.feedbackHistory.push({
      label: label || (numericDelta >= 0 ? 'Positive Spark' : 'Energy Dip'),
      delta: numericDelta,
      resultingVibe: nextVibe,
    });
    await session.save();

    res.json({ session });
  } catch (err) {
    next(err);
  }
});

export default router;
