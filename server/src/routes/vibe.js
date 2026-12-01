import { Router } from 'express';
import Profile from '../models/Profile.js';
import Interest from '../models/Interest.js';
import VibeScore from '../models/VibeScore.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { calculateVibeScore } from '../utils/vibeCalculator.js';
import { recordActivity } from '../utils/gamification.js';

const router = Router();

// Calculate Vibe Score between current user (or custom interest list) and a target profile
router.post('/calculate', optionalAuth, async (req, res, next) => {
  try {
    const { targetProfileId, customInterestIds, customStyle } = req.body;
    if (!targetProfileId) {
      return res.status(400).json({ error: 'targetProfileId is required.' });
    }

    const targetProfile = await Profile.findById(targetProfileId)
      .populate({ path: 'interests', populate: { path: 'category' } })
      .lean();

    if (!targetProfile) {
      return res.status(404).json({ error: 'Target profile not found.' });
    }

    let viewerProfile = null;
    if (Array.isArray(customInterestIds) && customInterestIds.length > 0) {
      const interests = await Interest.find({ _id: { $in: customInterestIds } })
        .populate('category')
        .lean();
      viewerProfile = {
        displayName: 'Your Custom Mix',
        conversationStyle: customStyle || 'Curious Explorer',
        interests,
      };
    } else if (req.user) {
      viewerProfile = await Profile.findOne({ user: req.user._id })
        .populate({ path: 'interests', populate: { path: 'category' } })
        .lean();
    }

    if (!viewerProfile) {
      return res.status(400).json({
        error: 'Sign in or select at least one interest to calculate a Vibe Score.',
      });
    }

    const result = calculateVibeScore(viewerProfile, targetProfile);

    let savedRecord = null;
    let reward = null;
    if (req.user && !customInterestIds) {
      savedRecord = await VibeScore.findOneAndUpdate(
        { viewerUser: req.user._id, targetProfile: targetProfile._id },
        {
          viewerUser: req.user._id,
          targetProfile: targetProfile._id,
          overallScore: result.overallScore,
          grade: result.grade,
          breakdown: result.breakdown,
          sharedInterestNames: result.sharedInterestNames,
          relatedPairs: result.relatedPairs,
          explanation: result.explanation,
          calculatedAt: new Date(),
        },
        { upsert: true, new: true }
      );
      reward = await recordActivity(req.user._id, 'vibeChecksRun', 1, 20);
    }

    res.json({
      vibe: result,
      targetProfile,
      savedId: savedRecord?._id || null,
      reward,
    });
  } catch (err) {
    next(err);
  }
});

// Get user's past calculated Vibe Scores
router.get('/history', requireAuth, async (req, res, next) => {
  try {
    const scores = await VibeScore.find({ viewerUser: req.user._id })
      .populate('targetProfile', 'displayName handle tagline avatarPalette conversationStyle')
      .sort({ calculatedAt: -1 })
      .limit(20)
      .lean();
    res.json({ scores });
  } catch (err) {
    next(err);
  }
});

export default router;
